import os

import geopandas as gpd
import requests

BASE_DOMAIN = "data.sfgov.org"
IDENTIFIER_SF_BIKES = "ygmz-vaxd"


def fetch_socrata_bikeways_sf() -> gpd.GeoDataFrame:
    url = f"https://{BASE_DOMAIN}/api/v3/views/{IDENTIFIER_SF_BIKES}/query.geojson"
    app_token = os.getenv("SOCRATA_APP_TOKEN")
    headers = {"X-App-Token": app_token} if app_token else {}

    options = {
        "query": "SELECT *",
    }

    print("[fetch][socrata_bikeways_sf] Starting request to SF Bike Network source...")
    res_bln_sf = requests.post(url, headers=headers, json=options)
    res_bln_sf.raise_for_status()
    print("[fetch][socrata_bikeways_sf] Request completed successfully.")

    gdf_network_sf = gpd.GeoDataFrame.from_features(res_bln_sf.json())
    if gdf_network_sf.crs is None:
        gdf_network_sf.set_crs(epsg=4326, inplace=True)

    # all columns to lowercase
    gdf_network_sf.columns = gdf_network_sf.columns.str.lower()
    print(f"[fetch][socrata_bikeways_sf] Loaded {len(gdf_network_sf)} records.")
    return gdf_network_sf
