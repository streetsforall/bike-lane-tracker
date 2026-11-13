import json
import os
import re
from pathlib import Path

import geopandas as gpd

from src.config import CRS, DATA_DIR_FINAL, DATA_DIR_RAW


def _to_camel_case(name: str) -> str:
    """Convert a snake_case string to camelCase."""
    underscore_target_regex = re.compile(r"_([a-zA-Z0-9])")

    return underscore_target_regex.sub(lambda m: m.group(1).upper(), name)


def _write_text(text: str, filename: str, output_dir: Path) -> None:
    """Write text to output_dir/filename, creating the directory if needed."""
    os.makedirs(output_dir, exist_ok=True)
    json_path = os.path.join(output_dir, filename)

    with open(json_path, "w", encoding="utf-8") as f:
        f.write(text)

    print(f"Exported JSON ({filename}): {json_path}")


def write_geoframe_to_json(
    frame: gpd.GeoDataFrame, filename: str, output_dir: Path = DATA_DIR_FINAL
) -> None:
    frame = frame.rename(columns={col: _to_camel_case(col) for col in frame.columns})
    export_frame = gpd.GeoDataFrame(frame, geometry="geometry", crs=CRS.OUTPUT.value)

    # Keep each feature object on one line for cleaner diffs in refresh workflow.
    export_json = json.loads(export_frame.to_json())
    features = export_json.pop("features", [])
    header_lines = "".join(
        f'  "{key}": {json.dumps(export_json[key], sort_keys=True, ensure_ascii=False)},\n'
        for key in sorted(export_json.keys())
    )
    feature_lines = ",\n".join(
        f"    {json.dumps(feature, sort_keys=True, ensure_ascii=False)}" for feature in features
    )
    text = f'{{\n{header_lines}  "features": [\n{feature_lines}\n  ]\n}}\n'
    _write_text(text, filename, output_dir)


def write_records_to_json(
    records: list[dict], filename: str, output_dir: Path = DATA_DIR_FINAL
) -> None:
    records = [{_to_camel_case(k): v for k, v in record.items()} for record in records]
    text = json.dumps(records, indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    _write_text(text, filename, output_dir)


def write_dict_to_json(data: dict, filename: str, output_dir: Path = DATA_DIR_FINAL) -> None:
    # Only top-level keys are field names; nested keys may be data (e.g. city names).
    data = {_to_camel_case(k): v for k, v in data.items()}
    text = json.dumps(data, indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    _write_text(text, filename, output_dir)


def write_city_census_blocks(
    tracts_in_city: gpd.GeoDataFrame,
    file_name: str,
    output_dir: Path = DATA_DIR_RAW,
) -> str:
    """
    * Census tracts that intersect a city boundary are exported to a GeoJSON file.
    * File is stored in data/raw directory.
    * This is a helper file for the network gaps analysis.
    """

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
