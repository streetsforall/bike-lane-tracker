import enum
from pathlib import Path

ETL_ROOT = Path(__file__).resolve().parents[1]
DATA_DIR_RAW = ETL_ROOT / "data" / "raw"
DATA_DIR_REFERENCE = ETL_ROOT / "data" / "reference"
DATA_DIR_FINAL = ETL_ROOT / "data" / "final"


class City(enum.Enum):
    LOS_ANGELES = "Los Angeles"
    SAN_FRANCISCO = "San Francisco"


class CRS(enum.Enum):
    PROJECTED = "EPSG:3310"  # California Albers (for area calculations)
    OUTPUT = "EPSG:4326"  # WGS-84 (for GeoJSON output)
