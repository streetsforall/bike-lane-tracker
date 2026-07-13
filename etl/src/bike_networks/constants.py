import enum

BIKE_NETWORK_FILE_NAME_LA = "protectedBikewaysLosAngeles.final.json"
BIKE_NETWORK_FILE_NAME_SF = "protectedBikewaysSanFrancisco.final.json"

COLUMNS_NETWORK = [
    "source_id",
    "street_name",
    "street_from",
    "street_to",
    "project_name",
    "project_url",
    "bikeway_class",
    "completion_year",
    "completion_month",
    "status",
    "lane_miles",
    "geometry",
    "city",
    "source",
    "source_updated_at",
]


class City(enum.Enum):
    LOS_ANGELES = "Los Angeles"
    SAN_FRANCISCO = "San Francisco"
    NEW_YORK = "New York"
    SEATTLE = "Seattle"


class Source(enum.Enum):
    BIKE_NETWORK = "Bike Network"
    SLOW_STREETS = "Slow Streets"
    BASEROW = "Baserow"


# From bike-lane-tracker/src/@types/project.ts
class Status(enum.Enum):
    COMPLETE = "complete"
    CONSTRUCTION = "construction"
    PLANNING = "planning"
    STALLED = "stalled"


class BikewayClass(enum.Enum):
    CLASS_I = "I"
    CLASS_II = "II"
    CLASS_III = "III"
    CLASS_IV = "IV"
    SLOW_STREET = "SLOW STREET"
