import geopandas as gpd
import pandas as pd
from dotenv import load_dotenv

from src.config import City
from src.fetchers import RawInputs, fetch_networks
from src.transformers import (
    filter_protected,
    group_by_year,
    normalize_columns,
    normalize_types,
    normalize_values,
    sort_network_rows_deterministic,
    transform_arcgis_bikeways_la,
    transform_arcgis_bikeways_sea,
    transform_arcgis_multi_use_trails_sea,
    transform_baserow_manual_projects_la,
    transform_baserow_manual_projects_sf,
    transform_socrata_bikeways_sf,
    transform_socrata_slow_streets_sf,
)
from src.writers import (
    export_city_protected_network,
    export_protected_totals,
)


def extract_raw_inputs() -> RawInputs:
    return fetch_networks()


def transform_bikeway_networks_sf(
    gdf_bike_network_sf_raw: gpd.GeoDataFrame,
    gdf_slow_streets_sf_raw: gpd.GeoDataFrame,
    baserow_manual_rows_sf_raw: list[dict],
) -> gpd.GeoDataFrame:

    gdf_bike_network_sf_transformed = transform_socrata_bikeways_sf(gdf_bike_network_sf_raw)
    gdf_slow_streets_sf_transformed = transform_socrata_slow_streets_sf(gdf_slow_streets_sf_raw)
    gdf_baserow_manual_sf_transformed, _ = transform_baserow_manual_projects_sf(
        baserow_manual_rows_sf_raw
    )

    gdf_union_sf = gpd.GeoDataFrame(
        pd.concat(
            [
                gdf_bike_network_sf_transformed,
                gdf_slow_streets_sf_transformed,
                gdf_baserow_manual_sf_transformed,
            ],
            ignore_index=True,
        ),
        geometry="geometry",
        crs="EPSG:4326",
    )

    gdf_union_sf_proc = normalize_columns(gdf_union_sf)
    gdf_union_sf_proc = normalize_values(gdf_union_sf_proc)
    gdf_union_sf_proc = normalize_types(gdf_union_sf_proc)
    gdf_union_sf_proc = filter_protected(gdf_union_sf_proc)
    gdf_union_sf_stage = sort_network_rows_deterministic(gdf_union_sf_proc)

    return gdf_union_sf_stage


def transform_bikeway_networks_la(
    gdf_bike_network_la_raw: gpd.GeoDataFrame,
    baserow_manual_rows_la_raw: list[dict],
) -> gpd.GeoDataFrame:

    gdf_bike_network_la_transformed = transform_arcgis_bikeways_la(gdf_bike_network_la_raw)
    gdf_baserow_manual_la_transformed, _ = transform_baserow_manual_projects_la(
        baserow_manual_rows_la_raw
    )

    gdf_union_la = gpd.GeoDataFrame(
        pd.concat(
            [gdf_bike_network_la_transformed, gdf_baserow_manual_la_transformed], ignore_index=True
        ),
        geometry="geometry",
        crs="EPSG:4326",
    )

    gdf_union_la_proc = normalize_columns(gdf_union_la)
    gdf_union_la_proc = normalize_values(gdf_union_la_proc)
    gdf_union_la_proc = normalize_types(gdf_union_la_proc)
    gdf_union_la_proc = filter_protected(gdf_union_la_proc)
    gdf_union_la_stage = sort_network_rows_deterministic(gdf_union_la_proc)

    return gdf_union_la_stage


def transform_protected_totals(
    gdf_bike_network_sea: gpd.GeoDataFrame,
    gdf_multi_use_trails_sea: gpd.GeoDataFrame,
) -> gpd.GeoDataFrame:
    gdf_bike_network_sea_stage = transform_arcgis_bikeways_sea(gdf_bike_network_sea)
    gdf_multi_use_trails_sea_stage = transform_arcgis_multi_use_trails_sea(gdf_multi_use_trails_sea)

    gdf_union_protected_totals_segments = gpd.GeoDataFrame(
        pd.concat(
            [gdf_bike_network_sea_stage, gdf_multi_use_trails_sea_stage],
            ignore_index=True,
        )
    )

    return group_by_year(gdf_union_protected_totals_segments)


def run() -> None:
    load_dotenv()

    raw_inputs = extract_raw_inputs()

    gdf_bike_network_sf_raw = raw_inputs.gdf_bike_network_sf_raw
    gdf_slow_streets_sf_raw = raw_inputs.gdf_slow_streets_sf_raw
    gdf_bike_network_la_raw = raw_inputs.gdf_bike_network_la_raw
    gdf_bike_network_sea_raw = raw_inputs.gdf_bike_network_sea_raw
    gdf_multi_use_trails_sea_raw = raw_inputs.gdf_multi_use_trails_sea_raw
    baserow_manual_rows_sf_raw = raw_inputs.baserow_manual_rows_sf_raw
    baserow_manual_rows_la_raw = raw_inputs.baserow_manual_rows_la_raw

    # SF Bike Network Transform
    gdf_union_sf_stage = transform_bikeway_networks_sf(
        gdf_bike_network_sf_raw, gdf_slow_streets_sf_raw, baserow_manual_rows_sf_raw
    )

    # LA Bike Network Transform
    gdf_union_la_stage = transform_bikeway_networks_la(
        gdf_bike_network_la_raw, baserow_manual_rows_la_raw
    )

    # Sum Miles Grouped By Year Transforms
    gdf_union_protected_totals_stage = transform_protected_totals(
        gdf_bike_network_sea_raw,
        gdf_multi_use_trails_sea_raw,
    )

    # Export Bike Network JSONs
    export_city_protected_network(gdf_union_sf_stage, City.SAN_FRANCISCO.value)
    export_city_protected_network(gdf_union_la_stage, City.LOS_ANGELES.value)

    # Export Sum Miles Grouped By Year JSON
    export_protected_totals(gdf_union_protected_totals_stage)


if __name__ == "__main__":
    run()
