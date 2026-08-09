import os

import pandas as pd

from src.clients import fetch_baserow
from src.writers import write_records_to_json

from .constants import (
    COLUMNS_PROTECTED_TOTALS,
    POPULATION_ADJUSTMENT_FACTOR,
    TRACKING_END_YEAR,
    TRACKING_START_YEAR,
)


def fetch_baserow_manual_protected_totals() -> list[dict]:
    la_table_id = os.getenv("BASEROW_SFA_BIKE_LANE_TRACKER_PROTECTED_TOTALS_TABLE_ID")
    url = f"https://api.baserow.io/api/database/rows/table/{la_table_id}/"
    return fetch_baserow(url=url, query_params={"user_field_names": "true"})


def transform_protected_totals(raw_data: list[dict]) -> list[dict]:
    if not raw_data:
        return []

    df = pd.DataFrame(raw_data).copy()

    lane_miles_columns = [
        f"lane_miles_{year}" for year in range(TRACKING_START_YEAR, TRACKING_END_YEAR + 1)
    ]
    for column in lane_miles_columns:
        if column not in df.columns:
            df[column] = pd.NA

    df_melt = df.melt(
        id_vars=["city", "latest_census_population", "updated_at"],
        value_vars=lane_miles_columns,
        var_name="completion_year_raw",
        value_name="lane_miles",
    )

    df_melt["completion_year"] = (
        df_melt["completion_year_raw"].str.extract(r"(\d{4})")[0].astype("Int64")
    )
    df_melt["lane_miles"] = pd.to_numeric(df_melt["lane_miles"], errors="coerce")
    df_melt["latest_census_population"] = pd.to_numeric(
        df_melt["latest_census_population"], errors="coerce"
    )

    df_melt = df_melt[df_melt["lane_miles"].notna()].copy()

    valid_population = df_melt["latest_census_population"].notna() & (
        df_melt["latest_census_population"] > 0
    )
    df_melt["lane_miles_per_100k_population"] = pd.NA
    df_melt.loc[valid_population, "lane_miles_per_100k_population"] = (
        df_melt.loc[valid_population, "lane_miles"]
        / df_melt.loc[valid_population, "latest_census_population"]
        * POPULATION_ADJUSTMENT_FACTOR
    ).round(5)

    df_melt = df_melt[COLUMNS_PROTECTED_TOTALS].sort_values(
        by=["city", "completion_year"], na_position="last"
    )

    return df_melt.to_dict(orient="records")


def run_protected_totals_pipeline() -> None:
    """Run the ETL pipeline for protected totals data."""

    protected_totals_raw = fetch_baserow_manual_protected_totals()
    protected_totals_transformed = transform_protected_totals(protected_totals_raw)
    write_records_to_json(protected_totals_transformed, "protectedBikewaysTotals.json")
