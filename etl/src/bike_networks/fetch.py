import os
from typing import TypedDict

import geopandas as gpd

from src.clients import fetch_arcgis, fetch_baserow, fetch_socrata


class LosAngelesNetworkSources(TypedDict):
    network_raw: gpd.GeoDataFrame
    baserow_manual_raw: list[dict]


class SanFranciscoNetworkSources(TypedDict):
    network_raw: gpd.GeoDataFrame
    slow_streets_raw: gpd.GeoDataFrame
    baserow_manual_raw: list[dict]


def fetch_arcgis_bikeways_la() -> gpd.GeoDataFrame:
    url = (
        "https://services1.arcgis.com/tp9wqSVX1AitKgjd/arcgis/rest/services/"
        "LA_City_Bikeways/FeatureServer/0/query"
    )
    return fetch_arcgis(
        url=url,
        query_params={},
    )


def fetch_baserow_manual_projects_la() -> list[dict]:
    la_table_id = os.getenv("BASEROW_SFA_BIKE_LANE_TRACKER_LA_TABLE_ID")
    url = f"https://api.baserow.io/api/database/rows/table/{la_table_id}/"
    return fetch_baserow(url=url, query_params={"user_field_names": "true"})


def fetch_networks_los_angeles() -> LosAngelesNetworkSources:
    """Fetch all network-related data for Los Angeles."""
    gdf_bike_network_la_raw = fetch_arcgis_bikeways_la()
    baserow_manual_rows_la_raw = fetch_baserow_manual_projects_la()

    return {
        "network_raw": gdf_bike_network_la_raw,
        "baserow_manual_raw": baserow_manual_rows_la_raw,
    }


def fetch_socrata_bikeways_sf() -> gpd.GeoDataFrame:
    url = "https://data.sfgov.org/api/v3/views/ygmz-vaxd/query.geojson"
    return fetch_socrata(url=url, query_params={"query": "SELECT *"})


def fetch_socrata_slow_streets_sf() -> gpd.GeoDataFrame:
    url = "https://data.sfgov.org/api/v3/views/hkz3-itiu/query.geojson"
    return fetch_socrata(url=url, query_params={"query": "SELECT *"})


def fetch_baserow_manual_projects_sf() -> list[dict]:
    ptt_id = os.getenv("BASEROW_SFA_BIKE_LANE_TRACKER_SF_TABLE_ID")
    url = f"https://api.baserow.io/api/database/rows/table/{ptt_id}/"
    return fetch_baserow(url=url, query_params={"user_field_names": "true"})


def fetch_networks_san_francisco() -> SanFranciscoNetworkSources:
    """Fetch all network-related data for San Francisco."""
    bike_network_sf_raw = fetch_socrata_bikeways_sf()
    slow_streets_sf_raw = fetch_socrata_slow_streets_sf()
    baserow_manual_rows_raw = fetch_baserow_manual_projects_sf()

    return {
        "network_raw": bike_network_sf_raw,
        "slow_streets_raw": slow_streets_sf_raw,
        "baserow_manual_raw": baserow_manual_rows_raw,
    }
