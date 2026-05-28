import enum


class City(enum.Enum):
    LOS_ANGELES = "Los Angeles"
    SAN_FRANCISCO = "San Francisco"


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
    "source_id",  # renamed from objectid
    "street_name",  # renamed from streetname
    "street_from",  # renamed from from_st & f_st
    "street_to",  # renamed from to_st & t_st
    "project_name",  # NULL, manually matched later in processing
    "project_url",  # NULL, manually matched later in processing
    "bikeway_class",  # calculated column for bike lane type
    "completion_year",  # calculated column from install and update dates
    "completion_month",  # calculated column from install and update dates
    "status",  # calculated column using source dependent mapping function
    "lane_miles",  # rename length
    "geometry",
    "city",  # 'San Francisco'
    "source",  # calculated column designating source file
    "source_updated_at",  # renamed from data_loaded_at
]
