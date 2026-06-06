import os

import geopandas as gpd
import requests

BASE_DOMAIN = "data.cityofnewyork.us"
IDENTIFIER_NYC_BIKES = "mzxg-pwib"


def fetch_socrata_bikeways_nyc() -> gpd.GeoDataFrame:
    url = f"https://{BASE_DOMAIN}/api/v3/views/{IDENTIFIER_NYC_BIKES}/query.geojson"
    app_token = os.getenv("SOCRATA_APP_TOKEN")
    headers = {"X-App-Token": app_token} if app_token else {}

    options = {
        "query": "SELECT *",
    }

    print("[fetch][socrata_bikeways_nyc] Starting request to NYC Bike Network source...")
    res_bln_nyc = requests.post(url, headers=headers, json=options)
    res_bln_nyc.raise_for_status()
    print("[fetch][socrata_bikeways_nyc] Request completed successfully.")

    gdf_network_nyc = gpd.GeoDataFrame.from_features(res_bln_nyc.json())
    if gdf_network_nyc.crs is None:
        gdf_network_nyc.set_crs(epsg=4326, inplace=True)

    # all columns to lowercase
    gdf_network_nyc.columns = gdf_network_nyc.columns.str.lower()
    print(f"[fetch][socrata_bikeways_nyc] Loaded {len(gdf_network_nyc)} records.")
    return gdf_network_nyc
