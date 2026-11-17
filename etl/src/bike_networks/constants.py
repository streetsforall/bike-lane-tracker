import enum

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
    "city",
    "source",
    "source_updated_at",
]

# Segments sharing these values are merged into a single project feature.
MERGE_KEY_COLUMNS = ["street_name", "completion_year", "completion_type", "status"]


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
