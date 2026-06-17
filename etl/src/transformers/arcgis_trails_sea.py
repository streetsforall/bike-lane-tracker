import pandas as pd

from src.config import COLUMNS_PROTECTED_TOTALS_GROUPED, COLUMNS_PROTECTED_TOTALS_SEGMENT, City

SEATTLE_CENSUS_POPULATION_2025 = (
    784777  # https://www.census.gov/quickfacts/fact/table/seattlecitywashington/PST045224
)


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


# This method calculates and structures the columns to fit COLUMNS_PROTECTED_TOTALS_SEGMENT.
# - completion_year     <- from "install_date" column, which is in format "YYYY-MM-DDTHH:MM:SS"
# - lane_miles          <- calculated from "shape__length" in feet;
#                          doubled for two-way
# - city                <- hardcoded to "Seattle" for this source
# - source_updated_at   <- TODO: source from metadata
def calculate_shared_columns(df: pd.DataFrame) -> pd.DataFrame:
    df_shared = df.copy()

    df_shared["city"] = City.SEATTLE.value

    df_shared["completion_year"] = pd.to_datetime(
        df_shared["install_date"], errors="coerce"
    ).dt.year

    df_shared["lane_miles"] = df_shared.apply(
        lambda row: (
            row["shape__length"] / 5280
            if row["model_type"] == "BKF-ONEWAY"
            else row["shape__length"] * 2 / 5280
        ),
        axis=1,
    )

    df_shared["source_updated_at"] = "2026-17-19T00:00:00"

    return df_shared[COLUMNS_PROTECTED_TOTALS_SEGMENT]


# This method groups by city and completion year, summing lane miles,
# and adjusting for population.
# It structures the output to fit COLUMNS_PROTECTED_TOTALS_GROUPED.
def group_by_year(df: pd.DataFrame) -> pd.DataFrame:
    df_grouped = (
        df.groupby(["city", "completion_year"])
        .agg({"lane_miles": "sum", "source_updated_at": "first"})
        .reset_index()
    )

    df_grouped["lane_miles_population_adjusted"] = df_grouped.apply(
        lambda row: row["lane_miles"] / SEATTLE_CENSUS_POPULATION_2025, axis=1
    )

    return df_grouped[COLUMNS_PROTECTED_TOTALS_GROUPED]


def transform_arcgis_bikeways_sea(df_network_sea: pd.DataFrame) -> pd.DataFrame:
    df_network_sea_stage = df_network_sea.copy()

    df_network_sea_stage = filter_protected(df_network_sea_stage)
    df_network_sea_stage = calculate_shared_columns(df_network_sea_stage)
    df_network_sea_stage = group_by_year(df_network_sea_stage)

    return df_network_sea_stage
