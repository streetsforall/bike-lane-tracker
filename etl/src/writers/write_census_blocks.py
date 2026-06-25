import os

import geopandas as gpd

from src.config import CRS

CITY_OUTPUT_FILE_NAMES = {
    "Los Angeles": "censusDataLosAngeles.json",
    "San Francisco": "censusDataSanFrancisco.json",
}

def export_city_census_blocks(
    tracts_in_city: gpd.GeoDataFrame,
    city: str,
    output_dir: str = "data/final",
) -> str:
    
    if city not in CITY_OUTPUT_FILE_NAMES:
        supported_cities = ", ".join(CITY_OUTPUT_FILE_NAMES.keys())
        raise ValueError(f"Unsupported city '{city}'. Expected one of: {supported_cities}.")
    
    os.makedirs(output_dir, exist_ok=True)
    output_gdf = tracts_in_city[
        [
            "GEOID20",              # 11-digit Census tract GEOID (state+county+tract)
            "STATEFP20",            # State FIPS (06)
            "COUNTYFP20",           # County FIPS
            "TRACTCE20",            # Tract code (6 digits)
            "NAME20",               # Tract name (e.g. "1011.10")
            "population",           # 2020 Census total population (whole tract)
            "area_fraction",        # Fraction of tract area inside city boundary
            "prorated_population",  # population × area_fraction
            "geometry",
        ]
    ].copy()

    output_path = os.path.join(output_dir, CITY_OUTPUT_FILE_NAMES[city])
    output_gdf = output_gdf.to_crs(CRS.OUTPUT.value)  # Convert to WGS-84 for GeoJSON output
    output_gdf.to_file(output_path, driver="GeoJSON")

    return output_path