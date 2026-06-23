import geopandas as gpd
import pandas as pd

from src.config import BikewayClass, City, Source, Status
from src.transformers.bike_network.shared import transform_baserow_manual_projects_by_city


def transform_arcgis_bikeways_la(gdf_network_la: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    # add columns
    gdf_network_la_stage = gdf_network_la.copy()

    # map input: 1, 2, 3, 4 to output: I, II, III, IV
    gdf_network_la_stage["bikeway_class"] = gdf_network_la_stage["class"].map(
        {
            1: BikewayClass.CLASS_I.value,
            2: BikewayClass.CLASS_II.value,
            3: BikewayClass.CLASS_III.value,
            4: BikewayClass.CLASS_IV.value,
        }
    )
    gdf_network_la_stage["project_url"] = None  # no project url in source, set to null

    # epoch unit time timestamp to datetime
    gdf_network_la_stage["install_date_type_temp"] = pd.to_datetime(
        gdf_network_la_stage["install_da"], errors="coerce", unit="ms"
    )
    gdf_network_la_stage["update_date_type_temp"] = pd.to_datetime(
        gdf_network_la_stage["update_date"], errors="coerce", unit="ms"
    )
    gdf_network_la_stage["completion_year"] = gdf_network_la_stage.apply(
        lambda row: max(row["install_date_type_temp"], row["update_date_type_temp"]).year,
        axis=1,
    )
    gdf_network_la_stage["completion_month"] = gdf_network_la_stage.apply(
        lambda row: max(row["install_date_type_temp"], row["update_date_type_temp"]).month,
        axis=1,
    )

    # constants
    gdf_network_la_stage["source"] = Source.BIKE_NETWORK.value
    gdf_network_la_stage["status"] = Status.COMPLETE.value
    gdf_network_la_stage["city"] = City.LOS_ANGELES.value

    # hardcode updated at to an ISO-like string value
    gdf_network_la_stage["source_updated_at"] = "2026-02-19T00:00:00"

    # rename columns for union
    gdf_network_la_stage = gdf_network_la_stage.rename(
        columns={
            "objectid": "source_id",
            "st_name": "street_name",
            "st_from": "street_from",
            "st_to": "street_to",
        }
    )

    gdf_network_la_stage = gpd.GeoDataFrame(
        gdf_network_la_stage, geometry="geometry", crs="EPSG:4326"
    )
    return gpd.GeoDataFrame(gdf_network_la_stage, geometry="geometry", crs="EPSG:4326")


def transform_baserow_manual_projects_la(
    rows_data_la: list[dict],
) -> gpd.GeoDataFrame:
    return transform_baserow_manual_projects_by_city(rows_data_la, City.LOS_ANGELES.value)
