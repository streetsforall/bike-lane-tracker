import pandas as pd

from src.transformers.protected_totals.los_angeles import transform_arcgis_bikeways_la_totals
from src.transformers.protected_totals.new_york import transform_socrata_bikeways_nyc_totals
from src.transformers.protected_totals.san_francisco import (
    transform_socrata_bikeways_sf_totals,
    transform_socrata_slow_streets_sf_totals,
)
from src.transformers.protected_totals.seattle import (
    transform_arcgis_bikeways_sea,
    transform_arcgis_multi_use_trails_sea,
)
from src.transformers.protected_totals.shared import group_by_year


def transform_protected_totals_la(
    gdf_bike_network_la_raw: pd.DataFrame,
) -> pd.DataFrame:
    df_la = transform_arcgis_bikeways_la_totals(gdf_bike_network_la_raw)
    return group_by_year(df_la)


def transform_protected_totals_sf(
    gdf_bike_network_sf_raw: pd.DataFrame,
    gdf_slow_streets_sf_raw: pd.DataFrame,
) -> pd.DataFrame:
    df_sf_bikeways = transform_socrata_bikeways_sf_totals(gdf_bike_network_sf_raw)
    df_sf_slow_streets = transform_socrata_slow_streets_sf_totals(gdf_slow_streets_sf_raw)

    df_segments = pd.concat(
        [df_sf_bikeways, df_sf_slow_streets],
        ignore_index=True,
    )

    return group_by_year(df_segments)


def transform_protected_totals_nyc(
    gdf_bike_network_nyc_raw: pd.DataFrame,
) -> pd.DataFrame:
    df_nyc = transform_socrata_bikeways_nyc_totals(gdf_bike_network_nyc_raw)
    return group_by_year(df_nyc)


def transform_protected_totals_sea(
    gdf_bike_network_sea_raw: pd.DataFrame,
    gdf_multi_use_trails_sea_raw: pd.DataFrame,
) -> pd.DataFrame:
    df_sea_bikeways = transform_arcgis_bikeways_sea(gdf_bike_network_sea_raw)
    df_sea_trails = transform_arcgis_multi_use_trails_sea(gdf_multi_use_trails_sea_raw)

    df_segments = pd.concat(
        [df_sea_bikeways, df_sea_trails],
        ignore_index=True,
    )

    return group_by_year(df_segments)
