from __future__ import annotations

from pathlib import Path

import geopandas as gpd
from shapely.ops import unary_union

from src.bike_networks.constants import Status
from src.config import CRS, FINAL_DATA_DIR
from src.writers import export_coverage_gaps

from .fetch_census import build_and_cache_census_data

MILES_TO_METERS = 1609.344
SQUARE_METERS_PER_SQUARE_MILE = MILES_TO_METERS**2
DEFAULT_DISTANCE_MILES = 0.25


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
    network_features_path: Path,
    completed: str,
    distance_miles: float = DEFAULT_DISTANCE_MILES,
) -> gpd.GeoDataFrame:
    """
    Return a GeoDataFrame splitting each census block into the piece covered by the feature
    buffer and the piece that is not within `distance_miles` of any feature.

    For each census block, splits its geometry into a covered piece (intersecting the feature
    buffer) and an uncovered piece (the remainder), each tagged with a ``covered`` flag and its
    own ``population`` value, scaled from the block's ``prorated_population`` by that piece's
    share of the block's area.

    Parameters
    ----------
    census_path:
        GeoJSON file containing census block polygons. Each feature must have a
        ``prorated_population`` property.
    network_features_path:
        GeoJSON file defining the features of interest (e.g. bike lanes as LineStrings).
    completed:
        ``"y"`` to include only features whose ``status`` property equals ``"complete"``;
        ``"n"`` to include only features whose ``status`` property does not equal ``"complete"``.
    distance_miles:
        Buffer radius in miles. Defaults to 0.25 (quarter mile).
    """
    census_gdf = gpd.read_file(census_path)
    features_gdf = gpd.read_file(network_features_path)

    if completed == "y":
        features_gdf = features_gdf[features_gdf["status"] == Status.COMPLETE.value]
    else:
        features_gdf = features_gdf[features_gdf["status"] != Status.COMPLETE.value]

    utm_epsg = _auto_utm_epsg(census_gdf)
    census_proj = census_gdf.to_crs(epsg=utm_epsg)
    features_proj = features_gdf.to_crs(epsg=utm_epsg)

    distance_m = distance_miles * MILES_TO_METERS
    features_union = unary_union(features_proj.geometry.buffer(distance_m))

    rows = []
    for _, block in census_proj.iterrows():
        block_area = block.geometry.area
        if block_area == 0:
            continue

        for covered, piece_geom in (
            (True, block.geometry.intersection(features_union)),
            (False, block.geometry.difference(features_union)),
        ):
            if piece_geom.is_empty:
                continue
            fraction = piece_geom.area / block_area
            population = block["prorated_population"] * fraction
            piece_area_sq_miles = piece_geom.area / SQUARE_METERS_PER_SQUARE_MILE
            rows.append({"geometry": piece_geom, "covered": covered, "population": population, "pop_density": population / piece_area_sq_miles})

    if not rows:
        return gpd.GeoDataFrame(
            columns=["geometry", "affected_population"], crs=f"EPSG:{utm_epsg}"
        ).to_crs(CRS.OUTPUT.value)

    result = gpd.GeoDataFrame(rows, crs=f"EPSG:{utm_epsg}")
    return result.to_crs(CRS.OUTPUT.value)


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------


def run_network_coverage_pipeline(city: str) -> None:
    """Run the network coverage pipeline for *city*.

    Builds and caches census tract data if not already present, then computes
    coverage gaps for completed and incomplete bike network features.
    """
    city_camel = city.replace(" ", "")

    census_path = build_and_cache_census_data(city)
    network_path = FINAL_DATA_DIR / f"protectedBikeways{city_camel}.json"

    coverage_gaps_completed = compute_coverage_gaps(
        census_path=census_path, network_features_path=network_path, completed="y"
    )
    coverage_gaps_incomplete = compute_coverage_gaps(
        census_path=census_path, network_features_path=network_path, completed="n"
    )

    export_coverage_gaps(coverage_gaps_completed, f"coverageGapsComplete{city_camel}.json")
    export_coverage_gaps(coverage_gaps_incomplete, f"coverageGapsIncomplete{city_camel}.json")
