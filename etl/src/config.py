import enum
from pathlib import Path

ETL_ROOT = Path(__file__).resolve().parents[1]
RAW_DATA_DIR = ETL_ROOT / "data" / "raw"
REFERENCE_DATA_DIR = ETL_ROOT / "data" / "reference"
FINAL_DATA_DIR = ETL_ROOT / "data" / "final"


class City(enum.Enum):
    LOS_ANGELES = "Los Angeles"
    SAN_FRANCISCO = "San Francisco"


class CRS(enum.Enum):
    PROJECTED = "EPSG:3310"  # California Albers (for area calculations)
    OUTPUT = "EPSG:4326"  # WGS-84 (for GeoJSON output)
