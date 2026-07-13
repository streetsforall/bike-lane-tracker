from dotenv import load_dotenv

from src.bike_networks.pipeline import (
    run_bike_network_los_angeles_pipeline,
    run_bike_network_san_francisco_pipeline,
)
from src.protected_totals import run_protected_totals_pipeline


def run() -> None:
    load_dotenv()

    run_bike_network_los_angeles_pipeline()
    run_bike_network_san_francisco_pipeline()
    run_protected_totals_pipeline()


if __name__ == "__main__":
    run()
