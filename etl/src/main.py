import geopandas as gpd
import pandas as pd
from dotenv import load_dotenv

from src.fetchers.arcgis_bikeways_la import fetch_arcgis_bikeways_la
from src.fetchers.baserow_manual_projects_la import fetch_baserow_manual_projects_la
from src.fetchers.baserow_manual_projects_sf import fetch_baserow_manual_projects_sf
from src.fetchers.socrata_bikeways_sf import fetch_socrata_bikeways_sf
from src.fetchers.socrata_slow_streets_sf import fetch_socrata_slow_streets_sf
from src.transformers.arcgis_bikeways_la import transform_arcgis_bikeways_la
from src.transformers.baserow_manual_projects_la import transform_baserow_manual_projects_la
from src.transformers.baserow_manual_projects_sf import transform_baserow_manual_projects_sf
from src.transformers.combine import combine_frames, export_outputs, filter_protected, standardize_combined
from src.transformers.socrata_bikeways_sf import transform_socrata_bikeways_sf
from src.transformers.socrata_slow_streets_sf import transform_socrata_slow_streets_sf


def run() -> None:
    load_dotenv()

    # Fetch source datasets
    gdf_network_sf = fetch_socrata_bikeways_sf()
    gdf_slow_streets_sf = fetch_socrata_slow_streets_sf()
    gdf_network_la = fetch_arcgis_bikeways_la()
    rows_data_sf = fetch_baserow_manual_projects_sf()
    rows_data_la = fetch_baserow_manual_projects_la()

    # Transform source datasets into aligned schemas
    gdf_network_sf_stage = transform_socrata_bikeways_sf(gdf_network_sf)
    gdf_slow_streets_sf_stage = transform_socrata_slow_streets_sf(gdf_slow_streets_sf)
    gdf_network_la_stage = transform_arcgis_bikeways_la(gdf_network_la)
    gdf_incomplete_sf_stage, _ = transform_baserow_manual_projects_sf(rows_data_sf)
    gdf_incomplete_la_stage, _ = transform_baserow_manual_projects_la(rows_data_la)
    gdf_incomplete_all_cities_stage = gpd.GeoDataFrame(
        pd.concat([gdf_incomplete_sf_stage, gdf_incomplete_la_stage], ignore_index=True),
        geometry="geometry",
        crs="EPSG:4326",
    )

    # Combine, standardize, filter, and export
    gdf_union_stage = combine_frames(
        gdf_network_sf_stage,
        gdf_slow_streets_sf_stage,
        gdf_network_la_stage,
        gdf_incomplete_all_cities_stage,
    )
    gdf_combined_stage = standardize_combined(gdf_union_stage)
    gdf_combined_protected = filter_protected(gdf_combined_stage)

    json_path = export_outputs(gdf_combined_protected)
    print(f"Exported JSON: {json_path}")


if __name__ == "__main__":
    run()
