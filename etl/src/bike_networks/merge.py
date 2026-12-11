import geopandas as gpd
import pandas as pd
from shapely.geometry import LineString, MultiLineString
from shapely.geometry.base import BaseGeometry

from .constants import MERGE_KEY_COLUMNS, Status


def combine_line_geometries(geometries: gpd.GeoSeries) -> BaseGeometry | None:
    """
    Combines a group's line geometries into a single MultiLineString, keeping part order.
    """
    lines = [geom for geom in geometries if isinstance(geom, (LineString, MultiLineString))]
    if not lines:
        return geometries.iloc[0]
    if len(lines) == 1:
        return lines[0]

    parts: list[LineString] = []
    for line in lines:
        parts.extend(line.geoms if isinstance(line, MultiLineString) else [line])
    return MultiLineString(parts)


def feature_ids(features: gpd.GeoDataFrame) -> pd.Index:
    """Builds each feature's id from its source and source_id, e.g. "bike-network-1596" or
    "baserow-140", so ids don't shift when other upstream rows are added or removed."""
    source_slugs = features["source"].str.lower().str.replace(" ", "-")
    ids = source_slugs + "-" + features["source_id"].astype("string")

    invalid_ids = ids[ids.isna() | ids.duplicated(keep=False)]
    if not invalid_ids.empty:
        raise ValueError(f"Feature ids must be present and unique: {invalid_ids.tolist()}")

    return pd.Index(ids)


def merge_segments_into_projects(segments: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Merges network segments that share MERGE_KEY_COLUMNS into one feature per project.

    Each merged feature takes its properties from the group's first segment, with lane_miles
    summed, geometries combined, and completion_month and row_updated_at set to the latest of its
    segments. Groups keep the order of their first segment, and null completion years group
    together. Gap rows are passed through unmerged: distinct gap projects without a street name
    all normalize to "UNLABELED" and would otherwise collapse into one. Features are indexed by
    feature_ids, which the writer outputs as each feature's id.
    """
    is_gap = segments["status"] == Status.GAP.value
    segments_to_merge = segments[~is_gap]
    gap_segments = segments[is_gap]

    # numbers groups by first appearance, so grouping on it keeps that order.
    group_ids = segments_to_merge.groupby(MERGE_KEY_COLUMNS, sort=False, dropna=False).ngroup()

    groups = segments_to_merge.groupby(group_ids, sort=True)

    projects = groups.head(1).copy()  # chooses group's first row as-is (nulls included)
    projects["lane_miles"] = groups["lane_miles"].sum(min_count=1).round(5).to_numpy()
    projects["geometry"] = groups["geometry"].agg(combine_line_geometries).to_numpy()
    # UTC ISO strings in one format, so the latest is the string max (nulls skipped).
    projects["row_updated_at"] = groups["row_updated_at"].max().to_numpy()
    # A group shares completion_year, so its latest month is its latest completion. Segments
    # without a month are skipped. If none have one, only the year is known.
    projects["completion_month"] = groups["completion_month"].max().array

    merged = gpd.GeoDataFrame(
        pd.concat([projects, gap_segments]),
        geometry="geometry",
        crs=segments.crs,
    )
    merged.index = feature_ids(merged)

    return merged
