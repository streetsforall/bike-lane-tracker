import pandas as pd

from src.config import COLUMNS_PROTECTED_TOTALS_SEGMENT, City


def filter_multi_use_trails(df: pd.DataFrame) -> pd.DataFrame:
    return df[(df["st_code"] == "Multipurpose Trail") & (df["access_code"] == "Open")]


def calculate_shared_columns(df: pd.DataFrame) -> pd.DataFrame:
    df_shared = df.copy()

    df_shared["city"] = City.SEATTLE.value
    df_shared["completion_year"] = pd.to_datetime(
        df_shared["sndseg_update"], unit="ms", errors="coerce"
    ).dt.year

    # Per source guidance, treat all selected trail rows as two-way facilities.
    df_shared["lane_miles"] = df_shared["shape__length"] * 2 / 5280
    df_shared["source_updated_at"] = "2026-06-17T00:00:00"

    return df_shared[COLUMNS_PROTECTED_TOTALS_SEGMENT]


def normalize_types(df: pd.DataFrame) -> pd.DataFrame:
    df_normalized = df.copy()

    df_normalized["completion_year"] = df_normalized["completion_year"].astype("Int64")
    df_normalized["lane_miles"] = df_normalized["lane_miles"].round(5).astype("float")
    df_normalized["city"] = df_normalized["city"].astype(str)
    df_normalized["source_updated_at"] = pd.to_datetime(
        df_normalized["source_updated_at"], errors="coerce"
    ).dt.strftime("%Y-%m-%dT%H:%M:%S")

    return df_normalized[COLUMNS_PROTECTED_TOTALS_SEGMENT]


def transform_arcgis_multi_use_trails_sea(df_trails_sea: pd.DataFrame) -> pd.DataFrame:
    df_trails_sea_stage = df_trails_sea.copy()

    df_trails_sea_stage = filter_multi_use_trails(df_trails_sea_stage)
    df_trails_sea_stage = calculate_shared_columns(df_trails_sea_stage)
    df_trails_sea_stage = normalize_types(df_trails_sea_stage)

    return df_trails_sea_stage
