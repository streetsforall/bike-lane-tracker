import os

import geopandas as gpd

from src.fetchers.shared import fetch_arcgis, fetch_baserow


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
