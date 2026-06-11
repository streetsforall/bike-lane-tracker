import os

import geopandas as gpd
import pandas as pd

from src.config import DESIRED_DIMENSIONS

CITY_OUTPUT_FILE_NAMES = {
    "Los Angeles": "protectedBikewaysLosAngeles.final.json",
    "San Francisco": "protectedBikewaysSanFrancisco.final.json",
}

ROW_SORT_COLUMNS = [column for column in DESIRED_DIMENSIONS if column != "geometry"]


def sort_network_rows_deterministic(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf_sorted = gdf.copy()
    gdf_sorted["_geometry_sort_key"] = gdf_sorted.geometry.to_wkt()

    gdf_sorted = gdf_sorted.sort_values(
        by=[*ROW_SORT_COLUMNS, "_geometry_sort_key"],
        kind="mergesort",
        na_position="last",
    )

    # TODO: formal id column

    return gdf_sorted.drop(columns="_geometry_sort_key")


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
        f.write(gdf_export.to_json(sort_keys=True))

    return json_path
