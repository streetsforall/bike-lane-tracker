import geopandas as gpd

from src.config import City
from src.writers import write_geoframe_to_json

from .fetch import fetch_networks_los_angeles, fetch_networks_san_francisco
from .merge import merge_segments_into_projects
from .transform import transform_bike_network_la, transform_bike_network_sf


def fetch_and_transform_network_segments(city: str) -> gpd.GeoDataFrame:
    """Fetch and transform a city's bike network sources into normalized, unmerged segments."""
    if city == City.LOS_ANGELES.value:
        sources_raw_la = fetch_networks_los_angeles()
        return transform_bike_network_la(
            sources_raw_la["network_raw"], sources_raw_la["baserow_manual_raw"]
        )
    if city == City.SAN_FRANCISCO.value:
        sources_raw_sf = fetch_networks_san_francisco()
        return transform_bike_network_sf(
            sources_raw_sf["network_raw"],
            sources_raw_sf["slow_streets_raw"],
            sources_raw_sf["baserow_manual_raw"],
        )
    raise ValueError(f"Unsupported city for bike network pipeline: {city}")


def merge_and_write_network_projects(city: str, segments: gpd.GeoDataFrame) -> None:
    """Merge a city's segments into project features and write protectedBikeways{City}.json."""
    city_camel = city.replace(" ", "")

    projects = merge_segments_into_projects(segments)
    write_geoframe_to_json(projects, f"protectedBikeways{city_camel}.json")
