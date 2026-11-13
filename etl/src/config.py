import enum
import os
from pathlib import Path

# Environment variables shared by the API clients, read once at import. Pipeline-specific ones
# live in each pipeline's constants.py.
SOCRATA_APP_TOKEN = os.getenv("SOCRATA_APP_TOKEN")
BASEROW_TOKEN = os.getenv("BASEROW_SFA_BIKE_LANE_TRACKER_TOKEN")

# File and directory paths for the ETL process
ETL_ROOT = Path(__file__).resolve().parents[1]
DATA_DIR_RAW = ETL_ROOT / "data" / "raw"
DATA_DIR_REFERENCE = ETL_ROOT / "data" / "reference"
DATA_DIR_FINAL = ETL_ROOT / "data" / "final"

# Shared by every Baserow table fetch; append "/{table_id}/".
BASEROW_ROWS_URL = "https://api.baserow.io/api/database/rows/table"


class City(enum.Enum):
    LOS_ANGELES = "Los Angeles"
    SAN_FRANCISCO = "San Francisco"


class CRS(enum.Enum):
    PROJECTED = "EPSG:3310"  # California Albers (for area calculations)
    OUTPUT = "EPSG:4326"  # WGS-84 (for GeoJSON output)
