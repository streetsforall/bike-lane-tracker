import json
import os
import re

import geopandas as gpd

from src.config import CRS

_UNDERSCORE_RE = re.compile(r"_([a-zA-Z0-9])")


def _to_camel_case(name: str) -> str:
    return _UNDERSCORE_RE.sub(lambda m: m.group(1).upper(), name)


def write_frame_to_geojson(
    frame: gpd.GeoDataFrame, filename: str, output_dir: str = "data/final"
) -> None:

    os.makedirs(output_dir, exist_ok=True)
    json_path = os.path.join(output_dir, filename)

    frame = frame.rename(columns={col: _to_camel_case(col) for col in frame.columns})
    export_frame = gpd.GeoDataFrame(frame.copy(), geometry="geometry", crs=CRS.OUTPUT.value)

    # Keep each feature object on one line for cleaner diffs in refresh workflow.
    export_json = json.loads(export_frame.to_json())
    with open(json_path, "w", encoding="utf-8") as f:
        features = export_json.pop("features", [])
        f.write("{\n")

        for key in sorted(export_json.keys()):
            value_json = json.dumps(export_json[key], sort_keys=True, ensure_ascii=False)
            f.write(f'  "{key}": {value_json},\n')

        f.write('  "features": [\n')
        for i, feature in enumerate(features):
            if i > 0:
                f.write(",\n")
            f.write("    ")
            f.write(json.dumps(feature, sort_keys=True, ensure_ascii=False))
        f.write("\n  ]\n}\n")

    print(f"Exported JSON ({filename}): {json_path}")


def write_records_to_json(
    records: list[dict], filename: str, output_dir: str = "data/final"
) -> None:
    os.makedirs(output_dir, exist_ok=True)
    json_path = os.path.join(output_dir, filename)

    records = [{_to_camel_case(k): v for k, v in record.items()} for record in records]

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2, sort_keys=True, ensure_ascii=False)
        f.write("\n")

    print(f"Exported JSON ({filename}): {json_path}")


def write_city_census_blocks(
    tracts_in_city: gpd.GeoDataFrame,
    file_name: str,
    output_dir: str = "data/final",
) -> str:

    if not file_name:
        raise ValueError("file_name must be provided.")

    os.makedirs(output_dir, exist_ok=True)
    output_gdf = tracts_in_city[
        [
            "GEOID20",  # 11-digit Census tract GEOID (state+county+tract)
            "STATEFP20",  # State FIPS (06)
            "COUNTYFP20",  # County FIPS
            "TRACTCE20",  # Tract code (6 digits)
            "NAME20",  # Tract name (e.g. "1011.10")
            "population",  # 2020 Census total population (whole tract)
            "area_fraction",  # Fraction of tract area inside city boundary
            "prorated_population",  # population × area_fraction
            "geometry",
        ]
    ].copy()

    output_path = os.path.join(output_dir, file_name)
    output_gdf = output_gdf.to_crs(CRS.OUTPUT.value)  # Convert to WGS-84 for GeoJSON output
    output_gdf.to_file(output_path, driver="GeoJSON")

    return output_path


def export_coverage_gaps(
    gap_gdf: gpd.GeoDataFrame,
    file_name: str,
    output_dir: str = "data/final",
) -> str:

    if not file_name:
        raise ValueError("file_name must be provided.")

    os.makedirs(output_dir, exist_ok=True)

    output_path = os.path.join(output_dir, file_name)

    gap_gdf = gap_gdf.rename(columns={col: _to_camel_case(col) for col in gap_gdf.columns})
    gap_gdf.to_file(output_path, driver="GeoJSON")

    return output_path
