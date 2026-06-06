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
    with open(json_path, "w", encoding="utf-8") as f:
        f.write(gdf_export.to_json())

    print(f"Exported JSON ({city}): {json_path}")

    return json_path
