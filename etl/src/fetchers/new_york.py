import geopandas as gpd

from src.fetchers.shared import fetch_socrata


def fetch_socrata_bikeways_nyc() -> gpd.GeoDataFrame:
    url = "https://data.cityofnewyork.us/api/v3/views/mzxg-pwib/query.geojson"
    return fetch_socrata(url=url, query_params={"query": "SELECT *"})
