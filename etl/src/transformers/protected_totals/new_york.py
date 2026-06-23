import json

import pandas as pd
from shapely.geometry import shape

from src.config import COLUMNS_PROTECTED_TOTALS_SEGMENT, City


def _normalize_nyc_geometry(row: pd.Series):
    # Prefer explicit the_geom field when present; fallback to GeoDataFrame geometry column.
    the_geom = row.get("the_geom")

    if isinstance(the_geom, dict):
        try:
            return shape(the_geom)
        except Exception:
            return row.get("geometry")

    if isinstance(the_geom, str):
        value = the_geom.strip()
        if value.startswith("{") and value.endswith("}"):
            try:
                return shape(json.loads(value))
            except Exception:
                return row.get("geometry")

    return row.get("geometry")


def transform_socrata_bikeways_nyc_totals(gdf: pd.DataFrame) -> pd.DataFrame:
    df = gdf.copy()

    facility = df["facilitycl"].astype(str).str.strip().str.upper()
    status = df["status"].astype(str).str.strip().str.lower()

    df = df[facility.isin(["I", "L"]) & (status == "current")]

    df["geometry_nyc"] = df.apply(_normalize_nyc_geometry, axis=1)

    # Project to EPSG:2263 to estimate line miles in NYC.
    geo_series = pd.Series(df["geometry_nyc"], index=df.index)
    try:
        gseries_projected = geo_series
        gseries_projected = gseries_projected
        # Build a GeoSeries only for length computation.
        import geopandas as gpd

        gseries_projected = gpd.GeoSeries(geo_series, crs="EPSG:4326").to_crs("EPSG:2263")
        lane_miles = gseries_projected.length / 5280
    except Exception:
        lane_miles = pd.Series([pd.NA] * len(df), index=df.index, dtype="float")

    bikedir = df["bikedir"].astype(str).str.strip()
    two_way_multiplier = bikedir.eq("2").map({True: 2.0, False: 1.0})

    df["city"] = City.NEW_YORK.value
    df["completion_year"] = pd.to_datetime(df["instdate"], errors="coerce").dt.year
    df["lane_miles"] = lane_miles * two_way_multiplier

    source_updated_col = None
    for candidate in ["data_loaded_at", "last_updated", "updated_at", "source_updated_at"]:
        if candidate in df.columns:
            source_updated_col = candidate
            break

    if source_updated_col:
        df["source_updated_at"] = df[source_updated_col]
    else:
        df["source_updated_at"] = pd.NA

    df["completion_year"] = pd.to_numeric(df["completion_year"], errors="coerce").astype("Int64")
    df["lane_miles"] = pd.to_numeric(df["lane_miles"], errors="coerce").round(5).astype(float)
    df["source_updated_at"] = pd.to_datetime(df["source_updated_at"], utc=True, errors="coerce")
    df["source_updated_at"] = (
        df["source_updated_at"].dt.tz_localize(None).dt.strftime("%Y-%m-%dT%H:%M:%S")
    )

    return df[COLUMNS_PROTECTED_TOTALS_SEGMENT]
