import os

import geopandas as gpd

from src.fetchers.shared import fetch_baserow, fetch_socrata


def fetch_socrata_bikeways_sf() -> gpd.GeoDataFrame:
    url = "https://data.sfgov.org/api/v3/views/ygmz-vaxd/query.geojson"
    return fetch_socrata(url=url, query_params={"query": "SELECT *"})


def fetch_socrata_slow_streets_sf() -> gpd.GeoDataFrame:
    url = "https://data.sfgov.org/api/v3/views/hkz3-itiu/query.geojson"
    return fetch_socrata(url=url, query_params={"query": "SELECT *"})


def fetch_baserow_manual_projects_sf() -> list[dict]:
    sf_table_id = os.getenv("BASEROW_SFA_BIKE_LANE_TRACKER_SF_TABLE_ID")
    url = f"https://api.baserow.io/api/database/rows/table/{sf_table_id}/"
    return fetch_baserow(url=url, query_params={"user_field_names": "true"})
