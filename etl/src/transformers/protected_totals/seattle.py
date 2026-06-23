import pandas as pd

from src.config import COLUMNS_PROTECTED_TOTALS_SEGMENT, City


# This method filters the columns for protected bike lanes and off-street
# facilities, which are the focus of our project.
def filter_protected(df: pd.DataFrame) -> pd.DataFrame:
    # Target category values:
    # - BKF-PBL: Protected Bike Lanes
    # - BKF-OFFST: Miscellaneous Off Street Bicycle Facility
    df_filtered = df[df["category"].isin(["BKF-PBL", "BKF-OFFST"])]

    # TODO: all project statuses appear to represent complete lanes.
    # By nomenclature, we should likely filter by status "INSVC".
    # df_filtered = df_filtered[
    #     df_filtered["status"] == "INSVC"
    # ]

    return df_filtered


def filter_multi_use_trails(df: pd.DataFrame) -> pd.DataFrame:
    return df[(df["st_code"] == "Multipurpose Trail") & (df["access_code"] == "Open")]


# This method calculates and structures the columns to fit COLUMNS_PROTECTED_TOTALS_SEGMENT.
#
# - completion_year     <- from "install_date" column, which is in timestamp in epoch time (ms)
# - lane_miles          <- calculated from "shape__length" in feet;
#                          doubled for two-way
# - city                <- hardcoded to "Seattle" for this source
# - source_updated_at   <- TODO: source from metadata
def calculate_bikeways_shared_columns(df: pd.DataFrame) -> pd.DataFrame:
    df_shared = df.copy()

    # calculate shared columns
    df_shared["city"] = City.SEATTLE.value
    df_shared["completion_year"] = pd.to_datetime(df_shared["install_date"], unit="ms").dt.year
    df_shared["lane_miles"] = df_shared.apply(
        lambda row: (
            row["shape__length"] / 5280
            if row["model_type"] == "BKF-ONEWAY"
            else row["shape__length"] * 2 / 5280
        ),
        axis=1,
    )
    df_shared["source_updated_at"] = "2026-06-17T00:00:00"

    return df_shared[COLUMNS_PROTECTED_TOTALS_SEGMENT]


def calculate_trails_shared_columns(df: pd.DataFrame) -> pd.DataFrame:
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


def transform_arcgis_bikeways_sea(df_network_sea: pd.DataFrame) -> pd.DataFrame:
    df_network_sea_stage = df_network_sea.copy()

    df_network_sea_stage = filter_protected(df_network_sea_stage)
    df_network_sea_stage = calculate_bikeways_shared_columns(df_network_sea_stage)
    df_network_sea_stage = normalize_types(df_network_sea_stage)

    return df_network_sea_stage


def transform_arcgis_multi_use_trails_sea(df_trails_sea: pd.DataFrame) -> pd.DataFrame:
    df_trails_sea_stage = df_trails_sea.copy()

    df_trails_sea_stage = filter_multi_use_trails(df_trails_sea_stage)
    df_trails_sea_stage = calculate_trails_shared_columns(df_trails_sea_stage)
    df_trails_sea_stage = normalize_types(df_trails_sea_stage)

    return df_trails_sea_stage
