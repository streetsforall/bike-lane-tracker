from src.config import REFERENCE_DATA_DIR, City

CITY_CENSUS_PRESETS = {
    City.LOS_ANGELES.value: {
        "state_fips": "06",
        "county_fips": "037",
        "city_boundary_json_path": str(REFERENCE_DATA_DIR / "boundaryLosAngeles.json"),
    },
    City.SAN_FRANCISCO.value: {
        "state_fips": "06",
        "county_fips": "075",
        "city_boundary_json_path": str(REFERENCE_DATA_DIR / "boundarySanFrancisco.json"),
    },
}
