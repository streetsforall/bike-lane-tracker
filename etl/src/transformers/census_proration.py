from __future__ import annotations

import geopandas as gpd
from shapely.validation import make_valid
import pandas as pd

from src.config import CRS

def build_city_tracts_geojson(
  county_fips: str,
    boundary_path: str,
    tracts_raw: gpd.GeoDataFrame,
    tract_populations: pd.DataFrame,
) -> gpd.GeoDataFrame:
    # ------------------------------------------------------------------
    # Step 1: Load the city boundary from the provided GeoJSON file
    # ------------------------------------------------------------------
    city_boundary_gdf = gpd.read_file(boundary_path)
    city_boundary_proj = city_boundary_gdf.to_crs(CRS.PROJECTED.value)
    # Dissolve all polygons into a single city boundary (handles multi-part)
    city_boundary = city_boundary_proj.dissolve().geometry.iloc[0]
    city_boundary = make_valid(city_boundary)

    # ------------------------------------------------------------------
    # Step 2: Filter the CA census tract shapefile
    # ------------------------------------------------------------------
    
    # Filter to the target county
    tracts = tracts_raw[tracts_raw["COUNTYFP"] == county_fips].copy()
    tracts = tracts.to_crs(CRS.PROJECTED.value)
    # The state-level tract shapefile uses "GEOID" (not "GEOID20").
    # Rename it to GEOID20 so the rest of the pipeline is consistent.
    if "GEOID" in tracts.columns and "GEOID20" not in tracts.columns:
        tracts = tracts.rename(columns={"GEOID": "GEOID20"})
    if "TRACTCE" in tracts.columns and "TRACTCE20" not in tracts.columns:
        tracts = tracts.rename(columns={"TRACTCE": "TRACTCE20"})
    if "NAME" in tracts.columns and "NAME20" not in tracts.columns:
        tracts = tracts.rename(columns={"NAME": "NAME20"})
    if "STATEFP" in tracts.columns and "STATEFP20" not in tracts.columns:
        tracts = tracts.rename(columns={"STATEFP": "STATEFP20"})
    if "COUNTYFP" in tracts.columns and "COUNTYFP20" not in tracts.columns:
        tracts = tracts.rename(columns={"COUNTYFP": "COUNTYFP20"})

    # ------------------------------------------------------------------
    # Step 3: Merge with tract-level population from the Census API
    # ------------------------------------------------------------------
    # The TIGER tract shapefile uses GEOID20 = state(2) + county(3) + tract(6) = 11 chars
    tracts = tracts.merge(tract_populations, on="GEOID20", how="left")
    tracts["population"] = tracts["population"].fillna(0).astype(int)

    # ------------------------------------------------------------------
    # Step 4: Intersect with city boundary, compute area fractions
    # ------------------------------------------------------------------
    tracts["tract_area_m2"] = tracts.geometry.area

    # Clip to city boundary – keeps only the portions inside the city
    tracts_in_city = gpd.clip(tracts, city_boundary).copy()
    tracts_in_city["clipped_area_m2"] = tracts_in_city.geometry.area

    # area_fraction = how much of the original tract is inside the city
    tracts_in_city["area_fraction"] = (
        tracts_in_city["clipped_area_m2"] / tracts_in_city["tract_area_m2"]
    ).clip(0, 1)

    # Prorated population
    tracts_in_city["prorated_population"] = (
        tracts_in_city["population"] * tracts_in_city["area_fraction"]
    ).round(1)

    return tracts_in_city
