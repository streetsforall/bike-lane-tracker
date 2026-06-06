import os

import geopandas as gpd
import requests

BASE_DOMAIN = "data.sfgov.org"
IDENTIFIER_SF_SLOW_STREETS = "hkz3-itiu"


def fetch_socrata_slow_streets_sf() -> gpd.GeoDataFrame:
    url = f"https://{BASE_DOMAIN}/api/v3/views/{IDENTIFIER_SF_SLOW_STREETS}/query.geojson"
    app_token = os.getenv("SOCRATA_APP_TOKEN")
    headers = {"X-App-Token": app_token} if app_token else {}

    options = {
        "query": "SELECT *",
    }

    print("[fetch][socrata_slow_streets_sf] Starting request to SF Slow Streets source...")
    res_slow_streets_sf = requests.post(url, headers=headers, json=options)
    res_slow_streets_sf.raise_for_status()
    print("[fetch][socrata_slow_streets_sf] Request completed successfully.")

    gdf_slow_streets_sf = gpd.GeoDataFrame.from_features(res_slow_streets_sf.json())
    if gdf_slow_streets_sf.crs is None:
        gdf_slow_streets_sf.set_crs(epsg=4326, inplace=True)

    # all columns to lowercase
    gdf_slow_streets_sf.columns = gdf_slow_streets_sf.columns.str.lower()
    print(f"[fetch][socrata_slow_streets_sf] Loaded {len(gdf_slow_streets_sf)} records.")
    return gdf_slow_streets_sf
