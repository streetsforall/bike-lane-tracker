import geopandas as gdf

from src.config import City
from src.writers import write_frame_to_geojson

from .fetch import fetch_networks_los_angeles, fetch_networks_san_francisco
from .transform import transform_bike_network_la, transform_bike_network_sf


def run_bike_network_pipeline(city: str) -> gdf.GeoDataFrame:
    """Run the ETL pipeline for bike network data by city."""
    if city == City.LOS_ANGELES.value:
        return run_bike_network_los_angeles_pipeline()
    if city == City.SAN_FRANCISCO.value:
        return run_bike_network_san_francisco_pipeline()
    raise ValueError(f"Unsupported city for bike network pipeline: {city}")


def run_bike_network_los_angeles_pipeline() -> gdf.GeoDataFrame:
    """run the ETL pipeline for Los Angeles bike network data."""

    sources_raw = fetch_networks_los_angeles()

    networks_la_raw = sources_raw["network_raw"]
    baserow_manual_rows_la_raw = sources_raw["baserow_manual_raw"]

    networks_la_transformed = transform_bike_network_la(networks_la_raw, baserow_manual_rows_la_raw)
    write_frame_to_geojson(networks_la_transformed, "protectedBikewaysLosAngeles.json")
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
    write_frame_to_geojson(networks_sf_transformed, "protectedBikewaysSanFrancisco.json")
    return networks_sf_transformed
