import geopandas as gpd
import pandas as pd

from src.config import COLUMNS_PROTECTED_TOTALS_SEGMENT, City


def transform_socrata_bikeways_nyc_totals(gdf: pd.DataFrame) -> pd.DataFrame:
    df = gdf.copy()

    # filter to only include protected bikeways (facilitycl = I or L) and current status
    df = df[df["facilitycl"].isin(["I", "L"]) & (df["status"] == "Current")]

    # Project to EPSG:2263 to estimate line miles in NYC.
    geo_series = gpd.GeoSeries(df["geometry"], crs="EPSG:4326")
    gseries_projected = geo_series.to_crs("EPSG:2263")
    lane_miles = gseries_projected.length / 5280

    # calculate two-way multiplier based on bikedir column,
    bikedir = df["bikedir"].astype(str).str.strip()
    two_way_multiplier = bikedir.eq("2").map({True: 2.0, False: 1.0})

    # constants
    df["city"] = City.NEW_YORK.value
    df["completion_year"] = pd.to_datetime(df["instdate"], errors="coerce").dt.year
    df["lane_miles"] = lane_miles * two_way_multiplier
    df["source_updated_at"] = "2026-08-18T00:00:00"  # TODO: find a way to use meta or source data

    # type normalization
    df["completion_year"] = pd.to_numeric(df["completion_year"], errors="coerce").astype("Int64")
    df["lane_miles"] = pd.to_numeric(df["lane_miles"], errors="coerce").round(5).astype(float)
    df["source_updated_at"] = pd.to_datetime(df["source_updated_at"], errors="coerce").dt.strftime(
        "%Y-%m-%dT%H:%M:%S"
    )

    return df[COLUMNS_PROTECTED_TOTALS_SEGMENT]
