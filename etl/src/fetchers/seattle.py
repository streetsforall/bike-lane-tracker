import geopandas as gpd

from src.fetchers.shared import fetch_arcgis


def fetch_arcgis_bikeways_sea() -> gpd.GeoDataFrame:
    url = (
        "https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/"
        "SDOT_Bike_Facilities/FeatureServer/2/query"
    )
    return fetch_arcgis(
        url=url,
        query_params={"returnGeometry": "false"},
    )


def fetch_arcgis_multi_use_trails_sea() -> gpd.GeoDataFrame:
    url = (
        "https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/"
        "SDOT_Bike_Facilities/FeatureServer/1/query"
    )
    return fetch_arcgis(
        url=url,
        query_params={"returnGeometry": "false"},
    )
