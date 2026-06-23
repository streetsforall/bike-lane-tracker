import pandas as pd

from src.config import COLUMNS_PROTECTED_TOTALS_SEGMENT, City


def transform_arcgis_bikeways_la_totals(gdf: pd.DataFrame) -> pd.DataFrame:
    df = gdf.copy()

    # Protected LA classes: class I and class IV.
    df = df[df["class"].isin([1, 4])]

    df["city"] = City.LOS_ANGELES.value
    df["completion_year"] = pd.to_datetime(df["install_da"], unit="ms", errors="coerce").dt.year
    df["lane_miles"] = pd.to_numeric(df["shape__length"], errors="coerce") / 5280

    # TODO: use source metadata timestamp when available.
    df["source_updated_at"] = "2026-02-19T00:00:00"

    df["completion_year"] = pd.to_numeric(df["completion_year"], errors="coerce").astype("Int64")
    df["lane_miles"] = pd.to_numeric(df["lane_miles"], errors="coerce").round(5).astype(float)
    df["source_updated_at"] = pd.to_datetime(df["source_updated_at"], errors="coerce").dt.strftime(
        "%Y-%m-%dT%H:%M:%S"
    )

    return df[COLUMNS_PROTECTED_TOTALS_SEGMENT]
