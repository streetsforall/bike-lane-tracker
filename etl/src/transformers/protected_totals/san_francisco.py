import pandas as pd

from src.config import COLUMNS_PROTECTED_TOTALS_SEGMENT, City


def transform_socrata_bikeways_sf_totals(gdf: pd.DataFrame) -> pd.DataFrame:
    df = gdf.copy()

    facility_series = df["facility_t"].astype(str).str.strip().str.lower()
    df = df[facility_series.isin(["class i", "class iv"])]

    install_yr = pd.to_numeric(df["install_yr"], errors="coerce")
    update_yr = pd.to_numeric(df["update_yr"], errors="coerce")

    df["city"] = City.SAN_FRANCISCO.value
    df["completion_year"] = pd.concat([install_yr, update_yr], axis=1).max(axis=1)
    df["lane_miles"] = pd.to_numeric(df["length"], errors="coerce")
    df["source_updated_at"] = df.get("data_loaded_at")

    df["completion_year"] = pd.to_numeric(df["completion_year"], errors="coerce").astype("Int64")
    df["lane_miles"] = pd.to_numeric(df["lane_miles"], errors="coerce").round(5).astype(float)
    df["source_updated_at"] = pd.to_datetime(df["source_updated_at"], utc=True, errors="coerce")
    df["source_updated_at"] = (
        df["source_updated_at"].dt.tz_localize(None).dt.strftime("%Y-%m-%dT%H:%M:%S")
    )

    return df[COLUMNS_PROTECTED_TOTALS_SEGMENT]


def transform_socrata_slow_streets_sf_totals(gdf: pd.DataFrame) -> pd.DataFrame:
    df = gdf.copy()

    status_series = df["status"].astype(str).str.strip().str.lower()
    df = df[status_series == "implemented"]

    install_date = pd.to_datetime(df["install_date"], errors="coerce")

    df["city"] = City.SAN_FRANCISCO.value
    df["completion_year"] = install_date.dt.year
    df["lane_miles"] = pd.to_numeric(df["length"], errors="coerce")
    df["source_updated_at"] = df.get("data_loaded_at")

    df["completion_year"] = pd.to_numeric(df["completion_year"], errors="coerce").astype("Int64")
    df["lane_miles"] = pd.to_numeric(df["lane_miles"], errors="coerce").round(5).astype(float)
    df["source_updated_at"] = pd.to_datetime(df["source_updated_at"], utc=True, errors="coerce")
    df["source_updated_at"] = (
        df["source_updated_at"].dt.tz_localize(None).dt.strftime("%Y-%m-%dT%H:%M:%S")
    )

    return df[COLUMNS_PROTECTED_TOTALS_SEGMENT]
