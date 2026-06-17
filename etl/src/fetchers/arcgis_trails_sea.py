import geopandas as gpd
import requests

DOMAIN_IDENTIFIER = "ZOyb2t4B0UYuYNYH"
TITLE = "SDOT_Bike_Facilities"
LAYER_ID = 1


def fetch_arcgis_multi_use_trails_sea() -> gpd.GeoDataFrame:
    url = f"https://services.arcgis.com/{DOMAIN_IDENTIFIER}/arcgis/rest/services/{TITLE}/FeatureServer/{LAYER_ID}/query"

    # iterate response to iterate through pages
    all_features = []
    max_loops = 15
    loop_count = 0

    offset = 0
    limit = 1000

    print(
        "[fetch][arcgis_multi_use_trails_sea] "
        "Starting paginated request to SEA Multi-Use Trails source..."
    )
    while loop_count < max_loops:
        query_params: dict[str, str | int] = {
            "where": "1=1",
            "outFields": "*",
            "returnGeometry": "false",
            "outSR": "4326",
            "f": "geojson",
            "resultOffset": offset,
            "resultRecordCount": limit,
        }

        print(
            f"[fetch][arcgis_multi_use_trails_sea] Requesting page with offset={offset}, limit={limit}..."  # noqa: E501
        )
        res = requests.get(url, params=query_params)

        res.raise_for_status()
        print("[fetch][arcgis_multi_use_trails_sea] Page request completed successfully.")
        data = res.json()
        all_features.extend(data.get("features", []))

        exceeded_limit = data.get("properties", {}).get("exceededTransferLimit", False)

        if exceeded_limit:
            offset += limit
        else:
            break

        loop_count += 1

    gdf_network_sea = gpd.GeoDataFrame.from_features(all_features)
    if gdf_network_sea.crs is None:
        gdf_network_sea.set_crs(epsg=4326, inplace=True)

    # all columns to lowercase
    gdf_network_sea.columns = gdf_network_sea.columns.str.lower()
    print(f"[fetch][arcgis_multi_use_trails_sea] Loaded {len(gdf_network_sea)} records.")
    return gdf_network_sea
