import geopandas as gpd
import pandas as pd
from shapely.geometry import LineString, MultiLineString
from shapely.geometry.base import BaseGeometry

from .constants import MERGE_KEY_COLUMNS, Status


def combine_line_geometries(geometries: gpd.GeoSeries) -> BaseGeometry | None:
    """Combines a group's line geometries into a single MultiLineString, keeping part order.

    A group with only one line geometry keeps it unchanged. Null and non-line geometries are
    skipped; if there are no line geometries at all, the first geometry is kept as-is.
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


def merge_segments_into_projects(segments: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Merges network segments that share MERGE_KEY_COLUMNS into one feature per project.

    Each merged feature takes its properties from the group's first segment, with lane_miles
    summed and geometries combined. Groups keep the order of their first segment, and null
    completion years group together. Gap rows are passed through unmerged: distinct gap projects
    without a street name all normalize to "UNLABELED" and would otherwise collapse into one.
    """
    is_gap = segments["status"] == Status.GAP.value
    segments_to_merge = segments[~is_gap]
    gap_segments = segments[is_gap]

    # ngroup() numbers groups by first appearance, so grouping on it keeps that order.
    group_ids = segments_to_merge.groupby(MERGE_KEY_COLUMNS, sort=False, dropna=False).ngroup()
    groups = segments_to_merge.groupby(group_ids, sort=True)

    # head(1) keeps each group's first row as-is (nulls included), in ascending group order.
    projects = groups.head(1).copy()
    projects["lane_miles"] = groups["lane_miles"].sum(min_count=1).round(5).to_numpy()
    projects["geometry"] = groups["geometry"].agg(combine_line_geometries).to_numpy()

    return gpd.GeoDataFrame(
        pd.concat([projects, gap_segments]),
        geometry="geometry",
        crs=segments.crs,
    )
