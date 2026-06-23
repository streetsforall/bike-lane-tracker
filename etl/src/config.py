import enum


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

COLUMNS_PROTECTED_TOTALS_SEGMENT = [
    "city",
    "completion_year",
    "lane_miles",
    "source_updated_at",
]

COLUMNS_PROTECTED_TOTALS_GROUPED = [
    "city",
    "completion_year",
    "lane_miles",
    "lane_miles_per_100k_population",
    "source_updated_at",
]

CITY_CENSUS_POPULATION_2025 = {
    City.LOS_ANGELES.value: 3869089,  # https://www.census.gov/quickfacts/fact/table/losangelescitycalifornia/PST045225
    City.SAN_FRANCISCO.value: 826079,  # https://www.census.gov/quickfacts/fact/table/sanfranciscocitycalifornia/PST045225
    City.NEW_YORK.value: 8584629,  # https://www.census.gov/quickfacts/fact/table/newyorkcitynewyork/PST045224
    City.SEATTLE.value: 784777,  # https://www.census.gov/quickfacts/fact/table/seattlecitywashington/PST045224
}
POPULATION_ADJUSTMENT_FACTOR = 100000
