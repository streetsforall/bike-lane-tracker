from dotenv import load_dotenv

from src.bike_networks.pipeline import (
    fetch_and_transform_network_segments,
    merge_and_write_network_projects,
)
from src.config import City
from src.network_connectivity.pipeline import run_network_connectivity_pipeline
from src.network_coverage.pipeline import run_network_coverage_pipeline
from src.protected_totals.pipeline import run_protected_totals_pipeline


def run() -> None:
    load_dotenv()

    run_protected_totals_pipeline()

    for city in [City.LOS_ANGELES.value, City.SAN_FRANCISCO.value]:
        network_segments = fetch_and_transform_network_segments(city)
        merge_and_write_network_projects(city, network_segments)
        run_network_coverage_pipeline(city, network_segments)
        run_network_connectivity_pipeline(city, network_segments)


if __name__ == "__main__":
    run()
