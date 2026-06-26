import os

import geopandas as gpd

CITY_OUTPUT_FILE_NAMES = {
    "Los Angeles": "CoverageGapsLosAngeles",
    "San Francisco": "CoverageGapsSanFrancisco",
}

def export_coverage_gaps(
    gap_gdf: gpd.GeoDataFrame,
    city: str,
    complete: bool,
    output_dir: str = "data/final",
) -> str:
    
    if city not in CITY_OUTPUT_FILE_NAMES:
        supported_cities = ", ".join(CITY_OUTPUT_FILE_NAMES.keys())
        raise ValueError(f"Unsupported city '{city}'. Expected one of: {supported_cities}.")
    
    os.makedirs(output_dir, exist_ok=True)
    

    completed_str = "complete" if complete else "incomplete"
    output_path = os.path.join(output_dir, f"{completed_str}Bikeways{CITY_OUTPUT_FILE_NAMES[city]}.json")
    
    gap_gdf.to_file(output_path, driver="GeoJSON")

    return output_path