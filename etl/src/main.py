import geopandas as gpd
import pandas as pd
from dotenv import load_dotenv
from pathlib import Path

from src.config import CITY_PRESETS, City
from src.fetchers import (
    fetch_arcgis_bikeways_la,
    fetch_baserow_manual_projects_la,
    fetch_baserow_manual_projects_sf,
    fetch_socrata_bikeways_sf,
    fetch_socrata_slow_streets_sf,
)
from src.transformers import (
    filter_protected,
    normalize_columns,
    normalize_types,
    normalize_values,
    sort_network_rows_deterministic,
    transform_arcgis_bikeways_la,
    transform_baserow_manual_projects_la,
    transform_baserow_manual_projects_sf,
    transform_socrata_bikeways_sf,
    transform_socrata_slow_streets_sf,
    compute_coverage_gaps,
)
from src.writers import (
    export_output_for_city,
    export_coverage_gaps,
)


def run() -> None:
    load_dotenv()

    # San Francisco Protected Bikeway Network ETL
    gdf_bike_network_sf_raw = fetch_socrata_bikeways_sf()
    gdf_slow_streets_sf_raw = fetch_socrata_slow_streets_sf()
    gdf_baserow_manual_sf_raw = fetch_baserow_manual_projects_sf()

    gdf_bike_network_sf_transformed = transform_socrata_bikeways_sf(gdf_bike_network_sf_raw)
    gdf_slow_streets_sf_transformed = transform_socrata_slow_streets_sf(gdf_slow_streets_sf_raw)
    gdf_baserow_manual_sf_transformed, _ = transform_baserow_manual_projects_sf(
        gdf_baserow_manual_sf_raw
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
    gdf_union_sf_stage = filter_protected(gdf_union_sf_proc)
    gdf_union_sf_stage = sort_network_rows_deterministic(gdf_union_sf_stage)

    # Los Angeles Protected Bikeway Network ETL
    gdf_bike_network_la_raw = fetch_arcgis_bikeways_la()
    gdf_baserow_manual_la_raw = fetch_baserow_manual_projects_la()

    gdf_bike_network_la_transformed = transform_arcgis_bikeways_la(gdf_bike_network_la_raw)
    gdf_baserow_manual_la_transformed, _ = transform_baserow_manual_projects_la(
        gdf_baserow_manual_la_raw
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
    gdf_union_la_stage = filter_protected(gdf_union_la_proc)
    gdf_union_la_stage = sort_network_rows_deterministic(gdf_union_la_stage)

    # Compute coverage gaps for each city
    sf_coverage_gaps_completed = compute_coverage_gaps(
        census_path=Path(CITY_PRESETS[City.SAN_FRANCISCO.value]["census_tracts"]),
        features_gdf=gdf_union_sf_stage,
        completed="y"
    )
    la_coverage_gaps_completed = compute_coverage_gaps(
        census_path=Path(CITY_PRESETS[City.LOS_ANGELES.value]["census_tracts"]),
        features_gdf=gdf_union_la_stage,
        completed="y"
    )
    sf_coverage_gaps_incomplete = compute_coverage_gaps(
        census_path=Path(CITY_PRESETS[City.SAN_FRANCISCO.value]["census_tracts"]),
        features_gdf=gdf_union_sf_stage,
        completed="n"
    )
    la_coverage_gaps_incomplete = compute_coverage_gaps(
        census_path=Path(CITY_PRESETS[City.LOS_ANGELES.value]["census_tracts"]),
        features_gdf=gdf_union_la_stage,
        completed="n"
    )

    # Export outputs
    sf_json_path = export_output_for_city(gdf_union_sf_stage, City.SAN_FRANCISCO.value)
    la_json_path = export_output_for_city(gdf_union_la_stage, City.LOS_ANGELES.value)
    print(f"Exported JSON (San Francisco): {sf_json_path}")
    print(f"Exported JSON (Los Angeles): {la_json_path}")

    for city, gaps_completed, gaps_incomplete in [
        (City.SAN_FRANCISCO.value, sf_coverage_gaps_completed, sf_coverage_gaps_incomplete),
        (City.LOS_ANGELES.value, la_coverage_gaps_completed, la_coverage_gaps_incomplete),
    ]:
        completed_path = export_coverage_gaps(gaps_completed, city, complete=True)
        incomplete_path = export_coverage_gaps(gaps_incomplete, city, complete=False)
        print(f"Exported coverage gaps (completed) for {city}: {completed_path}")
        print(f"Exported coverage gaps (incomplete) for {city}: {incomplete_path}")


if __name__ == "__main__":
    run()
