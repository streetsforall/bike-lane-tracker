import json
import re
from pathlib import Path

import geopandas as gpd
import pandas as pd
import pytest
from shapely.geometry import LineString, MultiLineString

from src.bike_networks.constants import COLUMNS_NETWORK
from src.bike_networks.merge import merge_segments_into_projects
from src.config import CRS
from src.writers import write_geoframe_to_json

FIXTURES_DIR = Path(__file__).parent / "fixtures"


def make_segments(rows: list[dict]) -> gpd.GeoDataFrame:
    """Builds a segments frame shaped like the bike network transform output."""
    frame = pd.DataFrame(rows).reindex(columns=COLUMNS_NETWORK)
    for column in ["completion_year", "completion_month"]:
        frame[column] = frame[column].astype("Int64")
    frame["lane_miles"] = frame["lane_miles"].astype("float")
    return gpd.GeoDataFrame(frame, geometry="geometry", crs=CRS.OUTPUT.value)


def segment(street_name="MAIN ST", completion_year=2024, status="complete", **overrides) -> dict:
    return {
        "street_name": street_name,
        "completion_year": completion_year,
        "status": status,
        "lane_miles": 1.0,
        "geometry": LineString([(0, 0), (1, 1)]),
        **overrides,
    }


def test_merges_segments_sharing_street_year_and_status():
    segments = make_segments(
        [
            segment(lane_miles=1.25),
            segment(lane_miles=0.5),
            segment(completion_year=2023),
            segment(status="planning"),
            segment(street_name="OTHER ST"),
        ]
    )

    projects = merge_segments_into_projects(segments)

    assert len(projects) == 4
    assert projects.iloc[0]["lane_miles"] == pytest.approx(1.75)


def test_null_completion_years_group_together():
    segments = make_segments(
        [
            segment(completion_year=None, status="planning"),
            segment(completion_year=None, status="planning"),
        ]
    )

    projects = merge_segments_into_projects(segments)

    assert len(projects) == 1
    assert pd.isna(projects.iloc[0]["completion_year"])


def test_first_segment_properties_win_including_nulls():
    segments = make_segments(
        [
            segment(project_name=None, completion_month=3),
            segment(project_name="Second Project", completion_month=7),
        ]
    )

    project = merge_segments_into_projects(segments).iloc[0]

    assert pd.isna(project["project_name"])
    assert project["completion_month"] == 3


def test_groups_keep_first_appearance_order():
    segments = make_segments(
        [
            segment(street_name="B ST"),
            segment(street_name="A ST"),
            segment(street_name="B ST"),
        ]
    )

    projects = merge_segments_into_projects(segments)

    assert list(projects["street_name"]) == ["B ST", "A ST"]


def test_gap_segments_pass_through_unmerged_after_projects():
    segments = make_segments(
        [
            segment(street_name="UNLABELED", status="gap", project_name="Gap A"),
            segment(street_name="UNLABELED", status="gap", project_name="Gap B"),
            segment(),
        ]
    )

    projects = merge_segments_into_projects(segments)

    assert list(projects["status"]) == ["complete", "gap", "gap"]
    assert list(projects["project_name"].iloc[1:]) == ["Gap A", "Gap B"]


def test_combines_line_parts_in_order():
    first = LineString([(0, 0), (1, 0)])
    second = MultiLineString([[(2, 0), (3, 0)], [(4, 0), (5, 0)]])
    segments = make_segments([segment(geometry=first), segment(geometry=second)])

    geometry = merge_segments_into_projects(segments).iloc[0]["geometry"]

    assert geometry.equals_exact(MultiLineString([first, *second.geoms]), tolerance=0)


def test_single_segment_group_keeps_original_geometry():
    line = LineString([(0, 0), (1, 1)])
    segments = make_segments([segment(geometry=line)])

    geometry = merge_segments_into_projects(segments).iloc[0]["geometry"]

    assert geometry.geom_type == "LineString"
    assert geometry.equals_exact(line, tolerance=0)


def test_skips_null_geometries_when_combining():
    line = LineString([(0, 0), (1, 1)])
    segments = make_segments([segment(geometry=line), segment(geometry=None)])

    geometry = merge_segments_into_projects(segments).iloc[0]["geometry"]

    assert geometry.equals_exact(line, tolerance=0)


def _to_snake_case(name: str) -> str:
    return re.sub(r"([A-Z])", lambda m: "_" + m.group(1).lower(), name)


def _load_features(path: Path) -> list[dict]:
    with open(path, encoding="utf-8") as f:
        return json.load(f)["features"]


def test_matches_frontend_merge_on_real_segments(tmp_path):
    """Parity with the frontend's former mergeProjects (frontend/src/utils/calculations.ts).

    The fixtures are real ETL segments and that function's output on them, so the merged
    data the frontend renders is unchanged by moving the merge into the ETL.
    """
    input_features = _load_features(FIXTURES_DIR / "merge_parity_input.json")
    expected_features = _load_features(FIXTURES_DIR / "merge_parity_expected.json")

    segments = gpd.GeoDataFrame.from_features(input_features, crs=CRS.OUTPUT.value)
    segments = segments.rename(columns=_to_snake_case)
    segments = make_segments(segments.to_dict("records"))

    projects = merge_segments_into_projects(segments)
    write_geoframe_to_json(projects, "projects.json", output_dir=tmp_path)
    actual_features = _load_features(tmp_path / "projects.json")

    actual_merged = [f for f in actual_features if f["properties"]["status"] != "gap"]
    actual_gap = [f for f in actual_features if f["properties"]["status"] == "gap"]
    input_gap = [f for f in input_features if f["properties"]["status"] == "gap"]

    assert len(actual_merged) == len(expected_features)
    for expected, actual in zip(expected_features, actual_merged, strict=True):
        expected_properties = dict(expected["properties"])
        actual_properties = dict(actual["properties"])
        assert actual_properties.pop("laneMiles") == pytest.approx(
            expected_properties.pop("laneMiles"), abs=1e-9
        )
        assert actual_properties == expected_properties
        assert actual["geometry"] == expected["geometry"]

    assert [f["properties"] for f in actual_gap] == [f["properties"] for f in input_gap]
    assert [f["geometry"] for f in actual_gap] == [f["geometry"] for f in input_gap]
