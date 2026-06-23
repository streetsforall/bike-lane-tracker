import geopandas as gpd
import pandas as pd

from src.config import BikewayClass, City, Source, Status
from src.transformers.bike_network.shared import transform_baserow_manual_projects_by_city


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


def map_status_slow_streets(row: pd.Series):
    """Function maps slow street status to bike-lane-tracker status values."""
    status = row["status"]
    if pd.isnull(status):
        return status

    status_lower = status.lower()
    if status_lower == "implemented":
        return Status.COMPLETE.value
    if status_lower == "planned":
        return Status.PLANNING.value
    return status


def transform_socrata_slow_streets_sf(gdf_slow_streets_sf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    # add columns
    gdf_slow_streets_sf_proc = gdf_slow_streets_sf.copy()

    gdf_slow_streets_sf_proc["project_name"] = None
    gdf_slow_streets_sf_proc["project_url"] = None
    gdf_slow_streets_sf_proc["bikeway_class"] = BikewayClass.SLOW_STREET.value

    # install_date from string to datetime
    gdf_slow_streets_sf_proc["install_date_type_temp"] = pd.to_datetime(
        gdf_slow_streets_sf_proc["install_date"], errors="coerce"
    )
    gdf_slow_streets_sf_proc["completion_year"] = gdf_slow_streets_sf_proc[
        "install_date_type_temp"
    ].dt.year
    gdf_slow_streets_sf_proc["completion_month"] = gdf_slow_streets_sf_proc[
        "install_date_type_temp"
    ].dt.month
    gdf_slow_streets_sf_proc["source"] = Source.SLOW_STREETS.value
    gdf_slow_streets_sf_proc["status"] = gdf_slow_streets_sf_proc.apply(
        map_status_slow_streets, axis=1
    )
    gdf_slow_streets_sf_proc["city"] = City.SAN_FRANCISCO.value
    gdf_slow_streets_sf_proc["source_updated_at"] = gdf_slow_streets_sf_proc["data_loaded_at"]

    # rename columns for union
    gdf_slow_streets_sf_stage = gdf_slow_streets_sf_proc.rename(
        columns={
            "objectid": "source_id",
            "streetname": "street_name",
            "f_st": "street_from",
            "t_st": "street_to",
            "length": "lane_miles",
        }
    )

    gdf_slow_streets_sf_stage = gpd.GeoDataFrame(
        gdf_slow_streets_sf_stage, geometry="geometry", crs="EPSG:4326"
    )
    return gdf_slow_streets_sf_stage


def transform_baserow_manual_projects_sf(
    rows_data_sf: list[dict],
) -> gpd.GeoDataFrame:
    return transform_baserow_manual_projects_by_city(rows_data_sf, City.SAN_FRANCISCO.value)
