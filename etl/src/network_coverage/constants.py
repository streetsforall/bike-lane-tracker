import os

# Source URLs
CENSUS_TRACTS_ZIP_URL = "https://www2.census.gov/geo/tiger/TIGER2020/TRACT/tl_2020_06_tract.zip"
CENSUS_POPULATION_API_URL = "https://api.census.gov/data/2020/dec/pl"

# Environment variables, read once at import
CENSUS_API_KEY = os.getenv("CENSUS_API_KEY")
