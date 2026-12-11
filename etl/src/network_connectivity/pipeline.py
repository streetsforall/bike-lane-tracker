"""
Network connectivity analysis.

What share of short trips between where people live can be made on the all-ages network?

1. Generate trip points in proportion to census population, at a fixed density per resident
   and at least one per populated tract (fixed seed, so the output only changes when the
   network or census data does)
2. Pair up every two trip points 0.5-5 miles apart (straight line)
3. A trip succeeds when both ends are within 1/4 mile of the network (the same distance the
   coverage analysis uses) and the network connects them

This analysis uses ideas from low-stress connectivity (Mekuria, Furth & Nixon, 2012) and
the PeopleForBikes Bicycle Network Analysis, simplified to avoid modelling the full street grid.

Facilities connect where they cross or touch, and riders may hop up to 1/4 mile from the dead
end of a facility to another facility (e.g. riding a short stretch of street between two lanes).

Facilities are also grouped into "islands": pieces of network within 1/4 mile of each other.

Some cities also have all-ages facilities just outside the city boundary that riders can use to
connect between parts of the city (``OUTSIDE_CITY_LANES``). These count toward trip connectivity
only: they never count toward the city's network miles or islands, and are never written to any
output, so they are never drawn on the frontend as the city's bike lanes.
"""

from collections import Counter
from typing import Any

import geopandas as gpd
import numpy as np
import pandas as pd
import shapely

from src.bike_networks.constants import Status
from src.config import CRS, DATA_DIR_REFERENCE, City
from src.network_coverage.fetch_census import build_and_cache_census_data
from src.writers import write_records_to_json  # write_geoframe_to_json for islands export

METERS_PER_MILE = 1609.344

SNAP_DISTANCE_MILES = 0.25
# ~10,000 trip points for Los Angeles (3.88M residents); other cities get the same density.
TRIP_POINTS_PER_RESIDENT = 0.003
TRIP_POINT_SEED = 42
ACCESS_DISTANCE_MILES = 0.25
MIN_TRIP_MILES = 0.5
MAX_TRIP_MILES = 5.0
GRAPH_NODE_SPACING_MILES = 0.05  # max spacing between graph nodes along a facility

SNAP_M = SNAP_DISTANCE_MILES * METERS_PER_MILE

FUTURE_STATUSES = [
    Status.COMPLETE.value,
    Status.CONSTRUCTION.value,
    Status.PLANNING.value,
    Status.STALLED.value,
]
SCENARIOS: dict[str, list[str]] = {
    "built": [Status.COMPLETE.value],
    "future": FUTURE_STATUSES,
    "future_with_gaps_closed": [*FUTURE_STATUSES, Status.GAP.value],
}

# Facilities outside the city boundary that still connect parts of the city (see module doc).
# Hand-drawn reference layers; each feature's ``layer`` is "Existing" or "Planned".
OUTSIDE_CITY_LANES = {
    City.LOS_ANGELES.value: DATA_DIR_REFERENCE / "outside_city_lanes.geojson",
}
OUTSIDE_CITY_LAYER_STATUS = {
    "Existing": Status.COMPLETE.value,
    "Planned": Status.PLANNING.value,
}


def load_outside_city_lanes(city: str) -> gpd.GeoDataFrame | None:
    """Load *city*'s outside-city facilities as ``status`` + 2D line geometry, if it has any."""
    path = OUTSIDE_CITY_LANES.get(city)
    if path is None:
        return None
    lanes = gpd.read_file(path)
    unknown = set(lanes["layer"]) - set(OUTSIDE_CITY_LAYER_STATUS)
    if unknown:
        raise ValueError(f"Unknown layer(s) in {path.name}: {sorted(unknown)}")
    return gpd.GeoDataFrame(
        {"status": lanes["layer"].map(OUTSIDE_CITY_LAYER_STATUS)},
        geometry=shapely.force_2d(lanes.geometry.values),
        crs=lanes.crs,
    )


def to_lines(network_features: gpd.GeoDataFrame) -> np.ndarray:
    """Dissolve features into single-part lines, noded at crossings, in ``CRS.PROJECTED``."""
    geoms = network_features.geometry.to_crs(CRS.PROJECTED.value).dropna()
    return shapely.get_parts(shapely.line_merge(geoms.union_all()))


def find_islands(lines: np.ndarray) -> gpd.GeoDataFrame:
    """Group lines into islands of facilities within the snap distance, largest first."""
    # Buffering by half the snap distance makes nearby lines overlap; each disjoint polygon of
    # the union is one island. A line only ever touches its own island's polygon.
    blobs = shapely.get_parts(shapely.union_all(shapely.buffer(lines, SNAP_M / 2)))
    tree = shapely.STRtree(lines)
    members = [lines[tree.query(blob, "intersects")] for blob in blobs]
    geoms = [shapely.line_merge(shapely.union_all(m)) for m in members]

    islands = gpd.GeoDataFrame(
        {"network_miles": shapely.length(geoms) / METERS_PER_MILE},
        geometry=geoms,
        crs=CRS.PROJECTED.value,
    )
    islands = islands.sort_values("network_miles", ascending=False, ignore_index=True)
    islands["island_rank"] = islands.index + 1
    total_miles = islands["network_miles"].sum()
    islands["share_of_network"] = (islands["network_miles"] / total_miles).round(4)
    return islands


def network_nodes(lines: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """
    Break *lines* into graph nodes and label each node with the connected piece it belongs to.

    Returns ``(xy, piece)``: node coordinates, and a label per node shared by every node a rider
    can reach from it.
    """
    lines = shapely.segmentize(lines, GRAPH_NODE_SPACING_MILES * METERS_PER_MILE)
    node_ids: dict[tuple[int, int], int] = {}
    line_of_node: dict[int, int] = {}
    edges: set[tuple[int, int]] = set()
    for line_idx, line in enumerate(lines):
        # Vertices within ~1 m share a node, which joins lines where they cross or touch.
        ids = [node_ids.setdefault((round(x), round(y)), len(node_ids)) for x, y in line.coords]
        for n in ids:
            line_of_node.setdefault(n, line_idx)
        edges.update(
            (min(a, b), max(a, b)) for a, b in zip(ids[:-1], ids[1:], strict=True) if a != b
        )
    xy = np.array(list(node_ids), dtype=float)

    # Union-find: merge the nodes at each end of every edge into one piece.
    parent = list(range(len(xy)))

    def find(n: int) -> int:
        while parent[n] != n:
            parent[n] = parent[parent[n]]
            n = parent[n]
        return n

    def union(a: int, b: int) -> None:
        parent[find(a)] = find(b)

    for a, b in edges:
        union(a, b)

    # Each dead end also connects to other facilities within the snap distance.
    tree = shapely.STRtree(shapely.points(xy))
    degree = Counter(n for edge in edges for n in edge)
    for n in (n for n in range(len(xy)) if degree[n] == 1):
        for j in tree.query(shapely.Point(xy[n]), "dwithin", distance=SNAP_M):
            if line_of_node[int(j)] != line_of_node[n]:
                union(n, int(j))

    return xy, np.array([find(n) for n in range(len(xy))])


def sample_trip_points(census: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """
    Sample points in proportion to ``prorated_population``, ``TRIP_POINTS_PER_RESIDENT`` overall,
    and at least one per populated tract. Each point keeps its tract's ``GEOID20`` as ``geoid``.
    """
    census = census[census["prorated_population"] > 0].to_crs(CRS.PROJECTED.value)
    population = census["prorated_population"]
    point_count = round(population.sum() * TRIP_POINTS_PER_RESIDENT)
    weights = (population / population.sum()).to_numpy()
    counts = np.random.default_rng(TRIP_POINT_SEED).multinomial(point_count, weights)
    counts = np.maximum(counts, 1)
    points = census.geometry.sample_points(size=counts, rng=TRIP_POINT_SEED)
    points = gpd.GeoDataFrame(
        {"geoid": census["GEOID20"]}, geometry=points, crs=CRS.PROJECTED.value
    ).explode(index_parts=False)
    return points[~points.is_empty].reset_index(drop=True)


def compute_trip_connectivity(
    trip_points: gpd.GeoDataFrame, lines: np.ndarray
) -> tuple[dict[str, Any], pd.Series]:
    """
    Score trips between every pair of *trip_points* on *lines* (see module doc).

    Returns citywide stats, and each tract's share of connected trips among the trips starting
    or ending at its points (indexed by ``geoid``).
    """
    geoms = trip_points.geometry.values
    trip_xy = shapely.get_coordinates(geoms)

    # All trips (i < j) within the trip-length band. The spatial index finds pairs within the
    # max trip length without building every pair, which would not fit in memory.
    i, j = shapely.STRtree(geoms).query(geoms, "dwithin", distance=MAX_TRIP_MILES * METERS_PER_MILE)
    straight = np.hypot(*(trip_xy[i] - trip_xy[j]).T)
    in_band = (i < j) & (straight >= MIN_TRIP_MILES * METERS_PER_MILE)
    i, j = i[in_band], j[in_band]

    # Network piece each trip point can get on to (-1 if no facility within access distance).
    xy, piece = network_nodes(lines)
    point_idx, node_idx = shapely.STRtree(shapely.points(xy)).query_nearest(
        geoms, max_distance=ACCESS_DISTANCE_MILES * METERS_PER_MILE
    )
    point_piece = np.full(len(trip_xy), -1)
    point_piece[point_idx] = piece[node_idx]
    has_access = point_piece >= 0

    both_access = has_access[i] & has_access[j]
    connected = both_access & (point_piece[i] == point_piece[j])

    # Per tract: every trip counts toward the tracts at both of its ends.
    geoid = trip_points["geoid"].to_numpy()
    tract_connectivity = (
        pd.Series(np.concatenate([connected, connected]), index=geoid[np.concatenate([i, j])])
        .groupby(level=0)
        .mean()
    )

    stats = {
        "trip_count": len(i),
        "trip_points_with_access_share": round(float(has_access.mean()), 4),
        "trips_both_ends_access_share": round(float(both_access.mean()), 4),
        # Headline: share of all trips that can be made on the network.
        "trip_connectivity": round(float(connected.mean()), 4),
    }
    return stats, tract_connectivity


def compute_network_connectivity(
    network_features: gpd.GeoDataFrame,
    census: gpd.GeoDataFrame,
    outside_city_lanes: gpd.GeoDataFrame | None = None,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], gpd.GeoDataFrame]:
    """
    Run trip connectivity and island analysis for each scenario in ``SCENARIOS``.

    *outside_city_lanes* (``status`` + geometry) join the network for trip connectivity only;
    islands and network miles cover *network_features* alone.

    Returns one stats record per scenario, one record per tract with trip points (its point
    count and connectivity under each scenario), and every scenario's islands (in
    ``CRS.OUTPUT``).
    """
    trip_points = sample_trip_points(census)
    tracts = trip_points["geoid"].value_counts().sort_index().rename("trip_point_count").to_frame()
    stats, island_frames = [], []
    for scenario, statuses in SCENARIOS.items():
        lines = to_lines(network_features[network_features["status"].isin(statuses)])
        islands = find_islands(lines)
        trip_lines = lines
        if outside_city_lanes is not None:
            outside = outside_city_lanes[outside_city_lanes["status"].isin(statuses)]
            if not outside.empty:
                city = network_features[network_features["status"].isin(statuses)]
                trip_lines = to_lines(
                    pd.concat([city[["geometry"]], outside.to_crs(city.crs)[["geometry"]]])
                )
        trip_stats, tract_connectivity = compute_trip_connectivity(trip_points, trip_lines)
        tracts[scenario] = tract_connectivity.round(4)
        stats.append(
            {
                "scenario": scenario,
                "statuses": statuses,
                **trip_stats,
                "network_miles": round(islands["network_miles"].sum(), 2),
                "island_count": len(islands),
                "largest_island_miles": round(islands["network_miles"].iloc[0], 2),
                "largest_island_share": islands["share_of_network"].iloc[0],
                "trip_point_count": len(trip_points),
                "min_trip_miles": MIN_TRIP_MILES,
                "max_trip_miles": MAX_TRIP_MILES,
                "access_distance_miles": ACCESS_DISTANCE_MILES,
                "snap_distance_miles": SNAP_DISTANCE_MILES,
            }
        )
        island_frames.append(islands.assign(scenario=scenario))

    islands = pd.concat(island_frames, ignore_index=True)
    islands["network_miles"] = islands["network_miles"].round(3)
    islands = islands[["scenario", "island_rank", "network_miles", "share_of_network", "geometry"]]
    # NaN (a tract whose points have no trips in the length band) becomes null in JSON.
    tract_records = [
        {k: (None if pd.isna(v) else v) for k, v in record.items()}
        for record in tracts.reset_index().to_dict("records")
    ]
    islands_out = gpd.GeoDataFrame(islands, crs=CRS.PROJECTED.value).to_crs(CRS.OUTPUT.value)
    return stats, tract_records, islands_out


def run_network_connectivity_pipeline(city: str, network_segments: gpd.GeoDataFrame) -> None:
    """Compute connectivity stats and islands for *city*'s unmerged network segments."""
    city_camel = city.replace(" ", "")
    census = gpd.read_file(build_and_cache_census_data(city))
    stats, tracts, islands = compute_network_connectivity(
        network_segments, census, load_outside_city_lanes(city)
    )
    write_records_to_json(stats, f"networkConnectivity{city_camel}.json")
    # Keyed by tract GEOID; the frontend joins these onto the coverage gap tract pieces.
    write_records_to_json(tracts, f"networkConnectivityTracts{city_camel}.json")
    # Islands map export disabled until the frontend has a map layer for it.
    # write_geoframe_to_json(islands, f"networkIslands{city_camel}.json")
