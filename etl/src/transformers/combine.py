import datetime
import os

import geopandas as gpd
import pandas as pd

from src.config import BikewayClass, DESIRED_DIMENSIONS


def combine_frames(
    gdf_network_sf_stage: gpd.GeoDataFrame,
    gdf_slow_streets_sf_stage: gpd.GeoDataFrame,
    gdf_network_la_stage: gpd.GeoDataFrame,
    gdf_incomplete_all_cities_stage: gpd.GeoDataFrame,
) -> pd.DataFrame:
    # Union data sets with desired dimensions
    gdf_union_stage = pd.concat(
        [
            gdf_network_sf_stage[DESIRED_DIMENSIONS],
            gdf_slow_streets_sf_stage[DESIRED_DIMENSIONS],
            gdf_network_la_stage[DESIRED_DIMENSIONS],
            gdf_incomplete_all_cities_stage[DESIRED_DIMENSIONS],
        ],
        ignore_index=True,
    )
    return gdf_union_stage


def standardize_combined(gdf_union_stage: pd.DataFrame) -> pd.DataFrame:
    # update fields for grouping logic and update data types (coerce errors)
    gdf_combined_stage = gdf_union_stage.copy()

    # street name field standardization
    # If 'street_name' is missing and bikeway_class is "I" fill "BIKE PATH" else fill "UNLABELED"
    gdf_combined_stage["street_name"] = gdf_combined_stage.apply(
        lambda row: "BIKE PATH" if pd.isna(row["street_name"]) and row["bikeway_class"] == BikewayClass.CLASS_I.value else ("UNLABELED" if pd.isna(row["street_name"]) else row["street_name"]),
        axis=1,
    )
    gdf_combined_stage["street_name"] = gdf_combined_stage["street_name"].str.upper()

    # Update Data Types - coerce errors
    gdf_combined_stage["completion_year"] = pd.to_numeric(
        gdf_combined_stage["completion_year"], errors="coerce"
    ).astype("Int64")
    gdf_combined_stage["completion_month"] = pd.to_numeric(
        gdf_combined_stage["completion_month"], errors="coerce"
    ).astype("Int64")
    gdf_combined_stage["lane_miles"] = (
        pd.to_numeric(gdf_combined_stage["lane_miles"], errors="coerce").astype("float").round(5)
    )

    return gdf_combined_stage


def filter_protected(gdf_combined_stage: pd.DataFrame) -> pd.DataFrame:
    # Filters for protected bike lanes (class I, IV, and safe street)
    gdf_combined_protected = gdf_combined_stage[
        gdf_combined_stage["bikeway_class"].isin(
            [
                BikewayClass.CLASS_I.value,
                BikewayClass.CLASS_IV.value,
                BikewayClass.SLOW_STREET.value,
            ]
        )
    ]
    return gdf_combined_protected


def export_outputs(df_export: pd.DataFrame, output_dir: str = "data/final") -> str:
    os.makedirs(output_dir, exist_ok=True)
    short_timestamp_str = datetime.datetime.now().strftime("%Y-%m-%d")

    json_path = f"{output_dir}/protectedBikewaysAll.final.json"

    gdf_export = gpd.GeoDataFrame(df_export.copy(), geometry="geometry", crs="EPSG:4326")

    with open(json_path, "w", encoding="utf-8") as f:
        f.write(gdf_export.to_json())

    return json_path
