from datetime import UTC, datetime

import geopandas as gpd
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from src.config import BASEROW_TOKEN, SOCRATA_APP_TOKEN

REQUEST_TIMEOUT_SECONDS = 60


def create_session() -> requests.Session:
    """Create a session that retries rate limits, transient server errors, and dropped
    connections, waiting 0s, 4s, 8s, then 16s between its 5 attempts."""
    retry = Retry(
        total=4,
        backoff_factor=2,
        status_forcelist=[429, 500, 502, 503, 504],
        # Socrata queries are POSTs but only read data, so they are safe to retry.
        allowed_methods=["GET", "POST"],
        # Return the last failed response so raise_for_status reports its status and URL.
        raise_on_status=False,
    )
    session = requests.Session()
    session.mount("https://", HTTPAdapter(max_retries=retry))
    return session


# Shared by every source request in an ETL run.
SESSION = create_session()


def fetch_arcgis(
    url: str,
    query_params: dict[str, str | int],
) -> gpd.GeoDataFrame:
    all_features: list[dict] = []
    max_loops = 30
    loop_count = 0
    offset = 0
    limit = 1000

    print(f"[fetch][arcgis] Starting paginated request to {url}...")
    while loop_count < max_loops:
        params: dict[str, str | int] = {
            "where": "1=1",
            "outFields": "*",
            "outSR": "4326",
            "f": "geojson",
            **query_params,
            "resultOffset": offset,
            "resultRecordCount": limit,
        }

        print(f"[fetch][arcgis] Requesting page with offset={offset}, limit={limit}...")
        response = SESSION.get(url, params=params, timeout=REQUEST_TIMEOUT_SECONDS)
        response.raise_for_status()

        data = response.json()
        all_features.extend(data.get("features", []))

        exceeded_limit = data.get("properties", {}).get("exceededTransferLimit", False)
        if exceeded_limit:
            offset += limit
        else:
            break

        loop_count += 1

    gdf = gpd.GeoDataFrame.from_features(all_features)
    if gdf.crs is None:
        gdf.set_crs(epsg=4326, inplace=True)

    gdf.columns = gdf.columns.str.lower()
    print(f"[fetch][arcgis] Loaded {len(gdf)} records.")
    return gdf


def fetch_arcgis_layer_updated_at(layer_url: str) -> datetime:
    """Return when an ArcGIS feature layer's data was last edited, from the layer's metadata."""
    print(f"[fetch][arcgis] Requesting layer metadata from {layer_url}...")
    response = SESSION.get(layer_url, params={"f": "json"}, timeout=REQUEST_TIMEOUT_SECONDS)
    response.raise_for_status()

    data = response.json()
    # ArcGIS reports request errors in the body of an HTTP 200 response.
    if "error" in data:
        raise RuntimeError(
            f"[fetch][arcgis] Metadata request to {layer_url} failed: {data['error']}"
        )

    last_edit_ms = data["editingInfo"]["dataLastEditDate"]
    return datetime.fromtimestamp(last_edit_ms / 1000, tz=UTC)


def fetch_socrata(
    url: str,
    query_params: dict[str, str] | None = None,
) -> gpd.GeoDataFrame:
    headers = {"X-App-Token": SOCRATA_APP_TOKEN} if SOCRATA_APP_TOKEN else {}
    options = query_params or {"query": "SELECT *"}

    print(f"[fetch][socrata] Starting request to {url}...")
    response = SESSION.post(url, headers=headers, json=options, timeout=REQUEST_TIMEOUT_SECONDS)
    response.raise_for_status()

    gdf = gpd.GeoDataFrame.from_features(response.json())
    if gdf.crs is None:
        gdf.set_crs(epsg=4326, inplace=True)

    gdf.columns = gdf.columns.str.lower()
    print(f"[fetch][socrata] Loaded {len(gdf)} records.")
    return gdf


def fetch_socrata_dataset_updated_at(domain_url: str, view_id: str) -> datetime:
    """Return when a Socrata dataset's rows were last updated, from the dataset's metadata."""
    headers = {"X-App-Token": SOCRATA_APP_TOKEN} if SOCRATA_APP_TOKEN else {}
    url = f"{domain_url}/api/views/metadata/v1/{view_id}"

    print(f"[fetch][socrata] Requesting dataset metadata from {url}...")
    response = SESSION.get(url, headers=headers, timeout=REQUEST_TIMEOUT_SECONDS)
    response.raise_for_status()

    # e.g. "2026-10-24T17:42:44+0000"
    return datetime.fromisoformat(response.json()["dataUpdatedAt"]).astimezone(UTC)


def fetch_baserow(
    url: str,
    query_params: dict[str, str] | None = None,
) -> list[dict]:
    headers = {"Authorization": f"Token {BASEROW_TOKEN}"}

    print(f"[fetch][baserow] Starting request to {url}...")
    response = SESSION.get(
        url, headers=headers, params=query_params, timeout=REQUEST_TIMEOUT_SECONDS
    )
    response.raise_for_status()

    rows_data = response.json().get("results", [])
    print(f"[fetch][baserow] Loaded {len(rows_data)} rows.")
    return rows_data
