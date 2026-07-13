import json
import os

import geopandas as gpd
import pandas as pd


def write_frame_to_geojson(
    frame: gpd.GeoDataFrame | pd.DataFrame, filename: str, output_dir: str = "data/final"
) -> None:

    os.makedirs(output_dir, exist_ok=True)
    json_path = os.path.join(output_dir, filename)

    export_frame = gpd.GeoDataFrame(frame.copy(), geometry="geometry", crs="EPSG:4326")

    # write JSON with pretty formatting for data refresh yml workflow
    export_json = json.loads(export_frame.to_json())
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(export_json, f, indent=2, sort_keys=True, ensure_ascii=False)
        f.write("\n")

    print(f"Exported JSON ({filename}): {json_path}")


def write_records_to_json(
    records: list[dict], filename: str, output_dir: str = "data/final"
) -> None:
    os.makedirs(output_dir, exist_ok=True)
    json_path = os.path.join(output_dir, filename)

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2, sort_keys=True, ensure_ascii=False)
        f.write("\n")

    print(f"Exported JSON ({filename}): {json_path}")
