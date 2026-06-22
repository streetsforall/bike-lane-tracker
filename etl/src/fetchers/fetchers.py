from src.fetchers.los_angeles import (
    fetch_arcgis_bikeways_la,
    fetch_baserow_manual_projects_la,
)
from src.fetchers.models import RawInputs
from src.fetchers.new_york import fetch_socrata_bikeways_nyc
from src.fetchers.san_francisco import (
    fetch_baserow_manual_projects_sf,
    fetch_socrata_bikeways_sf,
    fetch_socrata_slow_streets_sf,
)
from src.fetchers.seattle import (
    fetch_arcgis_bikeways_sea,
    fetch_arcgis_multi_use_trails_sea,
)


def fetch_networks() -> RawInputs:
    gdf_bike_network_sf_raw = fetch_socrata_bikeways_sf()
    gdf_slow_streets_sf_raw = fetch_socrata_slow_streets_sf()
    gdf_bike_network_la_raw = fetch_arcgis_bikeways_la()
    gdf_bike_network_nyc_raw = fetch_socrata_bikeways_nyc()
    gdf_bike_network_sea_raw = fetch_arcgis_bikeways_sea()
    gdf_multi_use_trails_sea_raw = fetch_arcgis_multi_use_trails_sea()

    baserow_manual_rows_sf_raw = fetch_baserow_manual_projects_sf()
    baserow_manual_rows_la_raw = fetch_baserow_manual_projects_la()

    return RawInputs(
        gdf_bike_network_sf_raw=gdf_bike_network_sf_raw,
        gdf_slow_streets_sf_raw=gdf_slow_streets_sf_raw,
        gdf_bike_network_la_raw=gdf_bike_network_la_raw,
        gdf_bike_network_nyc_raw=gdf_bike_network_nyc_raw,
        gdf_bike_network_sea_raw=gdf_bike_network_sea_raw,
        gdf_multi_use_trails_sea_raw=gdf_multi_use_trails_sea_raw,
        baserow_manual_rows_sf_raw=baserow_manual_rows_sf_raw,
        baserow_manual_rows_la_raw=baserow_manual_rows_la_raw,
    )
