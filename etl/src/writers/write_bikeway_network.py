import json
import os

import geopandas as gpd
import pandas as pd

CITY_OUTPUT_FILE_NAMES = {
    "Los Angeles": "protectedBikewaysLosAngeles.final.json",
    "San Francisco": "protectedBikewaysSanFrancisco.final.json",
}


def export_output_for_city(
    df_export: pd.DataFrame, city: str, output_dir: str = "data/final"
) -> str:
    os.makedirs(output_dir, exist_ok=True)

    if city not in CITY_OUTPUT_FILE_NAMES:
        supported_cities = ", ".join(CITY_OUTPUT_FILE_NAMES.keys())
        raise ValueError(f"Unsupported city '{city}'. Expected one of: {supported_cities}.")

    json_path = os.path.join(output_dir, CITY_OUTPUT_FILE_NAMES[city])

    gdf_export = gpd.GeoDataFrame(df_export.copy(), geometry="geometry", crs="EPSG:4326")

    # write GeoJSON with pretty formatting for data refresh yml workflow
    geojson = json.loads(gdf_export.to_json(sort_keys=True))
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(geojson, f, indent=2, sort_keys=True, ensure_ascii=False)
        f.write("\n")

    return json_path
