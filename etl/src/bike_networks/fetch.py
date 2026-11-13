from typing import TypedDict

import geopandas as gpd

from src.clients import fetch_arcgis, fetch_baserow, fetch_socrata
from src.config import BASEROW_ROWS_URL

from .constants import (
    BASEROW_LA_TABLE_ID,
    BASEROW_SF_TABLE_ID,
    LA_BIKEWAYS_LAYER_URL,
    SF_BIKEWAYS_VIEW_ID,
    SF_OPEN_DATA_URL,
    SF_SLOW_STREETS_VIEW_ID,
)


class LosAngelesNetworkSources(TypedDict):
    network_raw: gpd.GeoDataFrame
    baserow_manual_raw: list[dict]


class SanFranciscoNetworkSources(TypedDict):
    network_raw: gpd.GeoDataFrame
    slow_streets_raw: gpd.GeoDataFrame
    baserow_manual_raw: list[dict]


def fetch_arcgis_bikeways_la() -> gpd.GeoDataFrame:
    return fetch_arcgis(
        url=f"{LA_BIKEWAYS_LAYER_URL}/query",
        query_params={},
    )


def fetch_baserow_manual_projects_la() -> list[dict]:
    url = f"{BASEROW_ROWS_URL}/{BASEROW_LA_TABLE_ID}/"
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
    url = f"{SF_OPEN_DATA_URL}/api/v3/views/{SF_BIKEWAYS_VIEW_ID}/query.geojson"
    return fetch_socrata(url=url, query_params={"query": "SELECT *"})


def fetch_socrata_slow_streets_sf() -> gpd.GeoDataFrame:
    url = f"{SF_OPEN_DATA_URL}/api/v3/views/{SF_SLOW_STREETS_VIEW_ID}/query.geojson"
    return fetch_socrata(url=url, query_params={"query": "SELECT *"})


def fetch_baserow_manual_projects_sf() -> list[dict]:
    url = f"{BASEROW_ROWS_URL}/{BASEROW_SF_TABLE_ID}/"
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
