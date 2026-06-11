import geopandas as gpd
import pandas as pd

from src.config import DESIRED_DIMENSIONS, BikewayClass


def normalize_columns(gdf_combined: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    # Enforce canonical ETL output columns and order.
    gdf = gdf_combined.copy()
    gdf = gdf.reindex(columns=DESIRED_DIMENSIONS, fill_value=pd.NA)

    return gdf


def normalize_values(gdf_combined: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf = gdf_combined.copy()

    # If 'street_name' is missing and bikeway_class is "I" fill "BIKE PATH" else fill "UNLABELED"
    gdf["street_name"] = gdf.apply(
        lambda row: (
            "BIKE PATH"
            if pd.isna(row["street_name"]) and row["bikeway_class"] == BikewayClass.CLASS_I.value
            else "UNLABELED"
            if pd.isna(row["street_name"])
            else row["street_name"]
        ),
        axis=1,
    )
    gdf["street_name"] = gdf["street_name"].str.upper()

    return gdf


def normalize_types(gdf_combined: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf = gdf_combined.copy()

    gdf["source_id"] = gdf["source_id"].astype("string")

    # Update Data Types - coerce errors
    gdf["completion_year"] = pd.to_numeric(gdf["completion_year"], errors="coerce").astype("Int64")
    gdf["completion_month"] = pd.to_numeric(gdf["completion_month"], errors="coerce").astype(
        "Int64"
    )
    gdf["lane_miles"] = pd.to_numeric(gdf["lane_miles"], errors="coerce").astype("float").round(5)

    # Normalize timestamps to JSON-safe ISO-like strings across all sources/cities.
    gdf["source_updated_at"] = (
        pd.to_datetime(gdf["source_updated_at"], utc=True, errors="coerce")
        .dt.tz_localize(None)
        .dt.strftime("%Y-%m-%dT%H:%M:%S")
    )

    return gdf


def sort_network_rows_deterministic(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf_sorted = gdf.copy()
    gdf_sorted["_geometry_sort_key"] = gdf_sorted.geometry.to_wkt()

    gdf_sorted = gdf_sorted.sort_values(
        by=["street_name", "_geometry_sort_key"],
        kind="mergesort",
        na_position="last",
    )

    # TODO: formal id column

    return gdf_sorted.drop(columns="_geometry_sort_key")


def filter_protected(gdf_combined: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    # Filters for protected bike lanes (class I, IV, and safe street)
    gdf_protected = gdf_combined[
        gdf_combined["bikeway_class"].isin(
            [
                BikewayClass.CLASS_I.value,
                BikewayClass.CLASS_IV.value,
                BikewayClass.SLOW_STREET.value,
            ]
        )
    ]
    return gdf_protected
