import geopandas as gpd
import pandas as pd

from src.transformers.bike_network.los_angeles import (
    transform_arcgis_bikeways_la,
    transform_baserow_manual_projects_la,
)
from src.transformers.bike_network.san_francisco import (
    transform_baserow_manual_projects_sf,
    transform_socrata_bikeways_sf,
    transform_socrata_slow_streets_sf,
)
from src.transformers.bike_network.shared import (
    filter_protected,
    normalize_columns,
    normalize_types,
    normalize_values,
    sort_network_rows_deterministic,
)


def normalize_bike_network(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf_proc = normalize_columns(gdf)
    gdf_proc = normalize_values(gdf_proc)
    gdf_proc = normalize_types(gdf_proc)
    gdf_proc = filter_protected(gdf_proc)
    gdf_stage = sort_network_rows_deterministic(gdf_proc)

    return gdf_stage


def transform_bike_network_sf(
    gdf_bike_network_sf_raw: gpd.GeoDataFrame,
    gdf_slow_streets_sf_raw: gpd.GeoDataFrame,
    baserow_manual_rows_sf_raw: list[dict],
) -> gpd.GeoDataFrame:
    gdf_bike_network_sf_transformed = transform_socrata_bikeways_sf(gdf_bike_network_sf_raw)
    gdf_slow_streets_sf_transformed = transform_socrata_slow_streets_sf(gdf_slow_streets_sf_raw)
    gdf_baserow_manual_sf_transformed = transform_baserow_manual_projects_sf(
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

    gdf_normalized_sf = normalize_bike_network(gdf_union_sf)

    return gdf_normalized_sf


def transform_bike_network_la(
    gdf_bike_network_la_raw: gpd.GeoDataFrame,
    baserow_manual_rows_la_raw: list[dict],
) -> gpd.GeoDataFrame:
    gdf_bike_network_la_transformed = transform_arcgis_bikeways_la(gdf_bike_network_la_raw)
    gdf_baserow_manual_la_transformed = transform_baserow_manual_projects_la(
        baserow_manual_rows_la_raw
    )

    gdf_union_la = gpd.GeoDataFrame(
        pd.concat(
            [gdf_bike_network_la_transformed, gdf_baserow_manual_la_transformed], ignore_index=True
        ),
        geometry="geometry",
        crs="EPSG:4326",
    )

    gdf_normalized_la = normalize_bike_network(gdf_union_la)

    return gdf_normalized_la
