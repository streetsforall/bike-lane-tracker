from __future__ import annotations

from pathlib import Path
from typing import Any

import geopandas as gpd
from shapely.ops import unary_union

from src.bike_networks.constants import Status
from src.config import CRS
from src.writers import write_geoframe_to_json

from .fetch_census import build_and_cache_census_data

MILES_TO_METERS = 1609.344
SQUARE_METERS_PER_SQUARE_MILE = MILES_TO_METERS**2
DEFAULT_DISTANCE_MILES = 0.25

# Output geometry is snapped to this grid, in degrees (about 10 cm). The overlay's floating-point
# noise differs between machines in about the 14th decimal, so without snapping every coordinate
# changes on each run. Snapping also removes hairline slivers the overlay leaves along edges.
OUTPUT_GRID_SIZE_DEGREES = 1e-6
OUTPUT_VALUE_DECIMALS = 2


# ---------------------------------------------------------------------------
# Coverage gap helpers
# ---------------------------------------------------------------------------


def _auto_utm_epsg(gdf: gpd.GeoDataFrame) -> int:
    """Return an appropriate UTM EPSG code based on the centroid of the GeoDataFrame."""
    centroid = gdf.to_crs(CRS.OUTPUT.value).union_all().centroid
    zone = int((centroid.x + 180) / 6) + 1
    epsg = 32600 + zone if centroid.y >= 0 else 32700 + zone
    return epsg


def compute_coverage_gaps(
    census_path: Path,
    network_features: gpd.GeoDataFrame,
    distance_miles: float = DEFAULT_DISTANCE_MILES,
) -> gpd.GeoDataFrame:
    """
    Return a GeoDataFrame splitting each census block into pieces covered by nearby network
    features and the piece that is not within `distance_miles` of any feature.

    For each census block, splits its geometry into one piece per network ``status`` present
    within `distance_miles` (tagged with that ``status`` and ``covered=True``) plus a remainder
    piece not near any feature (``status=None``, ``covered=False``). Each piece carries its own
    ``population`` value, scaled from the block's ``prorated_population`` by that piece's share
    of the block's area.

    When a piece is within `distance_miles` of features with different statuses at once, it is
    tagged with the highest-priority status present (``complete`` > ``construction`` >
    ``planning`` > ``stalled``, i.e. ``Status`` enum order) rather than being split further.
    ``gap`` features are excluded entirely: they never buffer/claim area, so this analysis
    ignores them.

    Parameters
    ----------
    census_path:
        GeoJSON file containing census block polygons. Each feature must have a
        ``prorated_population`` property.
    network_features:
        Features of interest (e.g. bike lane segments as LineStrings). Must have a ``status``
        column.
    distance_miles:
        Buffer radius in miles. Defaults to 0.25 (quarter mile).
    """
    census_gdf = gpd.read_file(census_path)

    utm_epsg = _auto_utm_epsg(census_gdf)
    census_proj = census_gdf.to_crs(epsg=utm_epsg)
    features_proj = network_features.to_crs(epsg=utm_epsg)

    distance_m = distance_miles * MILES_TO_METERS
    status_unions = []
    for status in Status:
        if status == Status.GAP:
            continue
        status_features = features_proj[features_proj["status"] == status.value]
        if status_features.empty:
            continue
        status_unions.append(
            (status.value, unary_union(status_features.geometry.buffer(distance_m)))
        )

    rows = []
    for _, block in census_proj.iterrows():
        block_area = block.geometry.area
        if block_area == 0:
            continue

        remaining_geom = block.geometry
        pieces: list[tuple[bool, str | None, Any]] = []
        for status_value, status_union in status_unions:
            piece_geom = remaining_geom.intersection(status_union)
            if not piece_geom.is_empty:
                pieces.append((True, status_value, piece_geom))
            remaining_geom = remaining_geom.difference(status_union)
        if not remaining_geom.is_empty:
            pieces.append((False, None, remaining_geom))

        for covered, piece_status, piece_geom in pieces:
            fraction = piece_geom.area / block_area
            population = block["prorated_population"] * fraction
            piece_area_sq_miles = piece_geom.area / SQUARE_METERS_PER_SQUARE_MILE
            rows.append(
                {
                    "geometry": piece_geom,
                    "geoid": block["GEOID20"],
                    "covered": covered,
                    "status": piece_status,
                    "population": population,
                    "pop_density": population / piece_area_sq_miles,
                }
            )

    if not rows:
        return gpd.GeoDataFrame(
            columns=["geometry", "geoid", "covered", "status", "population", "pop_density"],
            crs=f"EPSG:{utm_epsg}",
        ).to_crs(CRS.OUTPUT.value)

    result = gpd.GeoDataFrame(rows, crs=f"EPSG:{utm_epsg}")
    return result.to_crs(CRS.OUTPUT.value)


def snap_coverage_gaps(coverage_gaps: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Snap coverage gap geometry to OUTPUT_GRID_SIZE_DEGREES and round ``population`` and
    ``pop_density`` to OUTPUT_VALUE_DECIMALS, so unchanged inputs write unchanged output.

    Pieces that snap to nothing (slivers narrower than the grid) are dropped.
    """
    snapped = coverage_gaps.copy()
    snapped["geometry"] = snapped.geometry.set_precision(OUTPUT_GRID_SIZE_DEGREES)
    snapped = snapped[~snapped.geometry.is_empty].reset_index(drop=True)
    snapped["population"] = snapped["population"].round(OUTPUT_VALUE_DECIMALS)
    snapped["pop_density"] = snapped["pop_density"].round(OUTPUT_VALUE_DECIMALS)
    return snapped


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------


def run_network_coverage_pipeline(city: str, network_segments: gpd.GeoDataFrame) -> None:
    """Run the network coverage pipeline for *city*.

    Builds and caches census tract data if not already present, then computes
    status-tagged coverage gaps for the city's unmerged bike network segments.
    """
    city_camel = city.replace(" ", "")

    census_path = build_and_cache_census_data(city)

    coverage_gaps = compute_coverage_gaps(
        census_path=census_path, network_features=network_segments
    )

    write_geoframe_to_json(snap_coverage_gaps(coverage_gaps), f"coverageGaps{city_camel}.json")
