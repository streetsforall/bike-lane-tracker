import enum


class City(enum.Enum):
    LOS_ANGELES = "Los Angeles"
    SAN_FRANCISCO = "San Francisco"


class CRS(enum.Enum):
    PROJECTED = "EPSG:3310"  # California Albers (for area calculations)
    OUTPUT = "EPSG:4326"  # WGS-84 (for GeoJSON output)


CITY_PRESETS = {
    City.LOS_ANGELES.value: {
        "state_fips": "06",
        "county_fips": "037",
        "boundary": "../frontend/src/data/LosAngelesBoundary.json",
        "census_tracts": "../frontend/src/data/censusDataLosAngeles.json",
        "label": "City of Los Angeles",
    },
    City.SAN_FRANCISCO.value: {
        "state_fips": "06",
        "county_fips": "075",
        "boundary": "../frontend/src/data/SanFranciscoBoundary.json",
        "census_tracts": "../frontend/src/data/censusDataSanFrancisco.json",
        "label": "City of San Francisco",
    },
}
