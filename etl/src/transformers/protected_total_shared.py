import pandas as pd

from src.config import (
    CITY_CENSUS_POPULATION_2025,
    COLUMNS_PROTECTED_TOTALS_GROUPED,
    POPULATION_ADJUSTMENT_FACTOR,
)


# This method groups by city and completion year, summing lane miles,
# and adjusting for population.
# It structures the output to fit COLUMNS_PROTECTED_TOTALS_GROUPED.
def group_by_year(df: pd.DataFrame) -> pd.DataFrame:
    df_grouped = (
        df.groupby(["city", "completion_year"])
        .agg({"lane_miles": "sum", "source_updated_at": "first"})
        .reset_index()
    )

    df_grouped["lane_miles_per_100k_population"] = df_grouped.apply(
        lambda row: (
            row["lane_miles"]
            / CITY_CENSUS_POPULATION_2025[row["city"]]
            * POPULATION_ADJUSTMENT_FACTOR
        ),
        axis=1,
    )

    df_grouped["lane_miles_per_100k_population"] = (
        df_grouped["lane_miles_per_100k_population"].round(5).astype(float)
    )

    return df_grouped[COLUMNS_PROTECTED_TOTALS_GROUPED]
