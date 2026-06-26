import enum


class City(enum.Enum):
    LOS_ANGELES = "Los Angeles"
    SAN_FRANCISCO = "San Francisco"

CITY_PRESETS = {
    "Los Angeles": {
        "state_fips": "06",
        "county_fips": "037",
        "boundary": "../frontend/src/data/LosAngelesBoundary.json",
        "census_tracts": "../frontend/src/data/censusDataLosAngeles.json",
        "label": "City of Los Angeles",
    },
    "San Francisco": {
        "state_fips": "06",
        "county_fips": "075",
        "boundary": "../frontend/src/data/SanFranciscoBoundary.json",
        "census_tracts": "../frontend/src/data/censusDataSanFrancisco.json",
        "label": "City of San Francisco",
    },
}

TRACTS_URL = f"https://www2.census.gov/geo/tiger/TIGER2020/TRACT/tl_2020_06_tract.zip"

class CRS(enum.Enum):
    PROJECTED = "EPSG:3310"  # California Albers (for area calculations)
    OUTPUT = "EPSG:4326"     # WGS-84 (for GeoJSON output)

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


DESIRED_DIMENSIONS = [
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
