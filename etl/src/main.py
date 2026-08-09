from dotenv import load_dotenv

from src.bike_networks.pipeline import run_bike_network_pipeline
from src.config import City
from src.network_coverage.pipeline import run_network_coverage_pipeline
from src.protected_totals.pipeline import run_protected_totals_pipeline


def run() -> None:
    load_dotenv()

    run_protected_totals_pipeline()

    for city in [City.LOS_ANGELES.value, City.SAN_FRANCISCO.value]:
        run_bike_network_pipeline(city)
        run_network_coverage_pipeline(city)


if __name__ == "__main__":
    run()
