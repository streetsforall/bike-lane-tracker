import geopandas as gdf

from src.writers import write_frame_to_geojson

from .constants import BIKE_NETWORK_FILE_NAME_LA, BIKE_NETWORK_FILE_NAME_SF
from .fetch import fetch_networks_los_angeles, fetch_networks_san_francisco
from .transform import transform_bike_network_la, transform_bike_network_sf


def run_bike_network_los_angeles_pipeline() -> gdf.GeoDataFrame:
    """run the ETL pipeline for Los Angeles bike network data."""

    sources_raw = fetch_networks_los_angeles()

    networks_la_raw = sources_raw["network_raw"]
    baserow_manual_rows_la_raw = sources_raw["baserow_manual_raw"]

    networks_la_transformed = transform_bike_network_la(networks_la_raw, baserow_manual_rows_la_raw)
    write_frame_to_geojson(networks_la_transformed, BIKE_NETWORK_FILE_NAME_LA)
    return networks_la_transformed


def run_bike_network_san_francisco_pipeline() -> gdf.GeoDataFrame:
    """run the ETL pipeline for San Francisco bike network data."""
    sources_raw = fetch_networks_san_francisco()

    networks_sf_raw = sources_raw["network_raw"]
    slow_streets_sf_raw = sources_raw["slow_streets_raw"]
    baserow_manual_rows_sf_raw = sources_raw["baserow_manual_raw"]

    networks_sf_transformed = transform_bike_network_sf(
        networks_sf_raw, slow_streets_sf_raw, baserow_manual_rows_sf_raw
    )
    write_frame_to_geojson(networks_sf_transformed, BIKE_NETWORK_FILE_NAME_SF)
    return networks_sf_transformed
