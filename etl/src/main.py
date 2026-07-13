from dotenv import load_dotenv

from src.census_blocks.pipeline import run_census_blocks_pipeline
from src.config import City
from src.network_coverage.pipeline import run_network_coverage_pipeline


def run() -> None:
    load_dotenv()

    # run_bike_network_los_angeles_pipeline()
    # run_bike_network_san_francisco_pipeline()
    # run_protected_totals_pipeline()

    for city in [City.LOS_ANGELES.value, City.SAN_FRANCISCO.value]:
        run_census_blocks_pipeline(city)
        run_network_coverage_pipeline(city)


if __name__ == "__main__":
    run()
