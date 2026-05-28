import geopandas as gpd
import pandas as pd

from src.config import BikewayClass, City, Source, Status


def transform_socrata_bikeways_sf(gdf_network_sf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    # add and calculate columns
    gdf_network_sf_proc = gdf_network_sf.copy()

    gdf_network_sf_proc["project_name"] = None
    gdf_network_sf_proc["project_url"] = None

    # map facility type to bikeway class using string matching
    gdf_network_sf_proc["bikeway_class"] = (
        gdf_network_sf_proc["facility_t"]
        .str.strip()
        .str.lower()
        .map(
            {
                "class i": BikewayClass.CLASS_I.value,
                "class ii": BikewayClass.CLASS_II.value,
                "class iii": BikewayClass.CLASS_III.value,
                "class iv": BikewayClass.CLASS_IV.value,
            }
        )
    )

    # temp float columns to calculate completion year and month
    gdf_network_sf_proc["temp_float_install_yr"] = pd.to_numeric(
        gdf_network_sf_proc["install_yr"], errors="coerce"
    )
    gdf_network_sf_proc["temp_float_update_yr"] = pd.to_numeric(
        gdf_network_sf_proc["update_yr"], errors="coerce"
    )
    gdf_network_sf_proc["temp_float_install_mo"] = pd.to_numeric(
        gdf_network_sf_proc["install_mo"], errors="coerce"
    )
    gdf_network_sf_proc["temp_float_update_mo"] = pd.to_numeric(
        gdf_network_sf_proc["update_mo"], errors="coerce"
    )
    gdf_network_sf_proc["completion_year"] = gdf_network_sf_proc[
        ["temp_float_install_yr", "temp_float_update_yr"]
    ].max(axis=1)
    gdf_network_sf_proc["completion_month"] = gdf_network_sf_proc.apply(
        lambda row: (
            row["temp_float_update_mo"]
            if row["temp_float_update_yr"] > row["temp_float_install_yr"]
            else row["temp_float_install_mo"]
        ),
        axis=1,
    )

    gdf_network_sf_proc["source"] = Source.BIKE_NETWORK.value
    gdf_network_sf_proc["status"] = Status.COMPLETE.value
    gdf_network_sf_proc["city"] = City.SAN_FRANCISCO.value
    gdf_network_sf_proc["source_updated_at"] = gdf_network_sf_proc["data_loaded_at"]

    # rename columns for union
    gdf_network_sf_stage = gdf_network_sf_proc.rename(
        columns={
            "objectid": "source_id",
            "streetname": "street_name",
            "from_st": "street_from",
            "to_st": "street_to",
            "length": "lane_miles",
        }
    )

    gdf_network_sf_stage = gpd.GeoDataFrame(
        gdf_network_sf_stage, geometry="geometry", crs="EPSG:4326"
    )
    return gdf_network_sf_stage
