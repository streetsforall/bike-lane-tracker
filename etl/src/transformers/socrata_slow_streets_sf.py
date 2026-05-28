import geopandas as gpd
import pandas as pd

from src.config import BikewayClass, City, Source, Status


# Function maps slow street status to bike-lane-tracker status values
def map_status_slow_streets(row: pd.Series):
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
