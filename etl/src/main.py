import os

from dotenv import load_dotenv

from src.config import City
from src.fetchers import fetch_networks, load_raw_files, write_raw_files
from src.transformers import (
    transform_bike_network_la,
    transform_bike_network_sf,
    transform_protected_totals_la,
    transform_protected_totals_nyc,
    transform_protected_totals_sea,
    transform_protected_totals_sf,
)
from src.writers import (
    export_city_protected_network,
    export_protected_totals,
)


def run() -> None:
    load_dotenv()

    if os.getenv("FETCH_LOCAL", "false").lower() == "true":
        # Use cached raw files when present; otherwise fetch and persist new raw snapshots.
        # To force a new fetch, delete the raw files in the `raw` directory.
        raw_inputs = load_raw_files()
        if raw_inputs is None:
            raw_inputs = fetch_networks()
            write_raw_files(raw_inputs)
    else:
        raw_inputs = fetch_networks()

    # SF Bike Network Transform
    gdf_network_sf = transform_bike_network_sf(
        raw_inputs.gdf_bike_network_sf_raw,
        raw_inputs.gdf_slow_streets_sf_raw,
        raw_inputs.baserow_manual_rows_sf_raw,
    )

    # LA Bike Network Transform
    gdf_network_la = transform_bike_network_la(
        raw_inputs.gdf_bike_network_la_raw, raw_inputs.baserow_manual_rows_la_raw
    )

    # Sum Miles Grouped By Year Transforms
    gdf_protected_totals_la = transform_protected_totals_la(raw_inputs.gdf_bike_network_la_raw)
    gdf_protected_totals_sf = transform_protected_totals_sf(
        raw_inputs.gdf_bike_network_sf_raw,
        raw_inputs.gdf_slow_streets_sf_raw,
    )
    gdf_protected_totals_nyc = transform_protected_totals_nyc(raw_inputs.gdf_bike_network_nyc_raw)
    gdf_protected_totals_sea = transform_protected_totals_sea(
        raw_inputs.gdf_bike_network_sea_raw,
        raw_inputs.gdf_multi_use_trails_sea_raw,
    )

    # Export Bike Network JSONs
    export_city_protected_network(gdf_network_sf, City.SAN_FRANCISCO.value)
    export_city_protected_network(gdf_network_la, City.LOS_ANGELES.value)

    # Export Sum Miles Grouped By Year JSON
    export_protected_totals(
        gdf_protected_totals_la,
        gdf_protected_totals_sf,
        gdf_protected_totals_nyc,
        gdf_protected_totals_sea,
    )


if __name__ == "__main__":
    run()
