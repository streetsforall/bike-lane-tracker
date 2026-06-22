from __future__ import annotations

from dataclasses import dataclass

import geopandas as gpd


@dataclass(frozen=True)
class RawInputs:
    """Raw source payloads used by the current full ETL run."""

    gdf_bike_network_sf_raw: gpd.GeoDataFrame
    gdf_slow_streets_sf_raw: gpd.GeoDataFrame
    gdf_bike_network_la_raw: gpd.GeoDataFrame
    gdf_bike_network_nyc_raw: gpd.GeoDataFrame
    gdf_bike_network_sea_raw: gpd.GeoDataFrame
    gdf_multi_use_trails_sea_raw: gpd.GeoDataFrame
    baserow_manual_rows_sf_raw: list[dict]
    baserow_manual_rows_la_raw: list[dict]
