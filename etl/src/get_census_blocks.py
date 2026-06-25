import os
from dotenv import load_dotenv

from src.fetchers import (
    fetch_tract_populations, 
    download_zip_to_gdf,
)
from src.transformers import build_city_tracts_geojson
from src.writers import export_city_census_blocks
from src.config import (
    CITY_PRESETS,
    TRACTS_URL,
)

def run(city: str, api_key: str) -> None:
    tracts_raw = download_zip_to_gdf(TRACTS_URL, label="CA tracts (TIGER 2020)")
    tract_populations = fetch_tract_populations(CITY_PRESETS[city]["state_fips"], CITY_PRESETS[city]["county_fips"], api_key=api_key)
    city_tracts = build_city_tracts_geojson(
        county_fips=CITY_PRESETS[city]["county_fips"],
        boundary_path=CITY_PRESETS[city]["boundary"],
        tracts_raw=tracts_raw,
        tract_populations=tract_populations,
    )
    output_path = export_city_census_blocks(city_tracts, city=city)
    print(f"Wrote census blocks for {city} to {output_path}")

if __name__ == "__main__":
    load_dotenv()
    census_api_key = os.getenv("CENSUS_API_KEY")
    run("Los Angeles", api_key=census_api_key)
    run("San Francisco", api_key=census_api_key)