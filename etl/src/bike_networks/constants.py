import enum
import os

COLUMNS_NETWORK = [
    "source_id",
    "street_name",
    "street_from",
    "street_to",
    "project_name",
    "project_url",
    "project_notes",
    "bikeway_class",
    "completion_year",
    "completion_month",
    "completion_type",
    "install_year",
    "install_month",
    "upgrade_year",
    "upgrade_month",
    "status",
    "lane_miles",
    "geometry",
    "source",
    "row_updated_at",
]

# Segments sharing these values are merged into a single project feature.
MERGE_KEY_COLUMNS = [
    "street_name",
    "completion_year",
    "completion_type",
    "status",
    "bikeway_class",
]

# Source URLs
LA_BIKEWAYS_LAYER_URL = (
    "https://services1.arcgis.com/tp9wqSVX1AitKgjd/arcgis/rest/services/"
    "LA_City_Bikeways/FeatureServer/0"
)
SF_OPEN_DATA_URL = "https://data.sf.gov"
SF_BIKEWAYS_VIEW_ID = "ygmz-vaxd"
SF_SLOW_STREETS_VIEW_ID = "hkz3-itiu"

# Environment variables, read once at import
BASEROW_LA_TABLE_ID = os.getenv("BASEROW_LA_TABLE_ID")
BASEROW_SF_TABLE_ID = os.getenv("BASEROW_SF_TABLE_ID")

# SF Open Data timestamps without a timezone (e.g. data_as_of) are in Pacific time.
SF_OPEN_DATA_TIMEZONE = "America/Los_Angeles"


class Source(enum.Enum):
    BIKE_NETWORK = "Bike Network"
    SLOW_STREETS = "Slow Streets"
    BASEROW = "Baserow"


# From bike-lane-tracker/frontend/src/@types/project.ts
class Status(enum.Enum):
    COMPLETE = "complete"
    CONSTRUCTION = "construction"
    PLANNING = "planning"
    STALLED = "stalled"
    GAP = "gap"


class CompletionType(enum.Enum):
    NEW = "new"
    UPGRADE = "upgrade"


class BikewayClass(enum.Enum):
    CLASS_I = "I"
    CLASS_II = "II"
    CLASS_III = "III"
    CLASS_IV = "IV"
    SLOW_STREET = "SLOW STREET"


# Classes counted as protected bike lanes; other classes are filtered out (gap projects aside).
PROTECTED_BIKEWAY_CLASSES = [
    BikewayClass.CLASS_I.value,
    BikewayClass.CLASS_IV.value,
    BikewayClass.SLOW_STREET.value,
]


# Maps street suffix variants to a single form. (e.g. "VENICE BL" / "VENICE BLVD")
STREET_SUFFIX_MAP = {
    "BL": "BLVD",
    "BLVD": "BLVD",
    "DR": "DR",
    "DRIVE": "DR",
    "AV": "AVE",
    "AVE": "AVE",
    "AVENUE": "AVE",
    "ST": "ST",
    "STREET": "ST",
}
