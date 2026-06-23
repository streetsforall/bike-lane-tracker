import json
import os

import geopandas as gpd

from src.fetchers.los_angeles import (
    fetch_arcgis_bikeways_la,
    fetch_baserow_manual_projects_la,
)
from src.fetchers.models import RawInputs
from src.fetchers.new_york import fetch_socrata_bikeways_nyc
from src.fetchers.san_francisco import (
    fetch_baserow_manual_projects_sf,
    fetch_socrata_bikeways_sf,
    fetch_socrata_slow_streets_sf,
)
from src.fetchers.seattle import (
    fetch_arcgis_bikeways_sea,
    fetch_arcgis_multi_use_trails_sea,
)

RAW_GEOJSON_FILES = {
    "gdf_bike_network_sf_raw": "bikeNetworkSanFrancisco.raw.json",
    "gdf_slow_streets_sf_raw": "slowStreetsSanFrancisco.raw.json",
    "gdf_bike_network_la_raw": "bikeNetworkLosAngeles.raw.json",
    "gdf_bike_network_nyc_raw": "bikeNetworkNewYork.raw.json",
    "gdf_bike_network_sea_raw": "bikeNetworkSeattle.raw.json",
    "gdf_multi_use_trails_sea_raw": "multiUseTrailsSeattle.raw.json",
}

RAW_ROW_FILES = {
    "baserow_manual_rows_sf_raw": "manualProjectsSanFrancisco.raw.json",
    "baserow_manual_rows_la_raw": "manualProjectsLosAngeles.raw.json",
}


def write_raw_files(raw_inputs: RawInputs, output_dir: str = "data/raw") -> None:
    os.makedirs(output_dir, exist_ok=True)

    for attr_name, file_name in RAW_GEOJSON_FILES.items():
        gdf = getattr(raw_inputs, attr_name)
        json_path = os.path.join(output_dir, file_name)
        geojson = json.loads(gdf.to_json(sort_keys=True))
        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(geojson, f, indent=2, sort_keys=True, ensure_ascii=False)
            f.write("\n")

    for attr_name, file_name in RAW_ROW_FILES.items():
        rows = getattr(raw_inputs, attr_name)
        json_path = os.path.join(output_dir, file_name)
        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(rows, f, indent=2, sort_keys=True, ensure_ascii=False)
            f.write("\n")


def load_raw_files(output_dir: str = "data/raw") -> RawInputs | None:
    expected_files = [
        *RAW_GEOJSON_FILES.values(),
        *RAW_ROW_FILES.values(),
    ]
    if not all(os.path.exists(os.path.join(output_dir, file_name)) for file_name in expected_files):
        return None

    raw_geo: dict[str, gpd.GeoDataFrame] = {}
    for attr_name, file_name in RAW_GEOJSON_FILES.items():
        file_path = os.path.join(output_dir, file_name)
        raw_geo[attr_name] = gpd.read_file(file_path)

    raw_rows: dict[str, list[dict]] = {}
    for attr_name, file_name in RAW_ROW_FILES.items():
        file_path = os.path.join(output_dir, file_name)
        with open(file_path, encoding="utf-8") as f:
            raw_rows[attr_name] = json.load(f)

    return RawInputs(
        gdf_bike_network_sf_raw=raw_geo["gdf_bike_network_sf_raw"],
        gdf_slow_streets_sf_raw=raw_geo["gdf_slow_streets_sf_raw"],
        gdf_bike_network_la_raw=raw_geo["gdf_bike_network_la_raw"],
        gdf_bike_network_nyc_raw=raw_geo["gdf_bike_network_nyc_raw"],
        gdf_bike_network_sea_raw=raw_geo["gdf_bike_network_sea_raw"],
        gdf_multi_use_trails_sea_raw=raw_geo["gdf_multi_use_trails_sea_raw"],
        baserow_manual_rows_sf_raw=raw_rows["baserow_manual_rows_sf_raw"],
        baserow_manual_rows_la_raw=raw_rows["baserow_manual_rows_la_raw"],
    )


def fetch_networks() -> RawInputs:
    gdf_bike_network_sf_raw = fetch_socrata_bikeways_sf()
    gdf_slow_streets_sf_raw = fetch_socrata_slow_streets_sf()
    gdf_bike_network_la_raw = fetch_arcgis_bikeways_la()
    gdf_bike_network_nyc_raw = fetch_socrata_bikeways_nyc()
    gdf_bike_network_sea_raw = fetch_arcgis_bikeways_sea()
    gdf_multi_use_trails_sea_raw = fetch_arcgis_multi_use_trails_sea()

    baserow_manual_rows_sf_raw = fetch_baserow_manual_projects_sf()
    baserow_manual_rows_la_raw = fetch_baserow_manual_projects_la()

    return RawInputs(
        gdf_bike_network_sf_raw=gdf_bike_network_sf_raw,
        gdf_slow_streets_sf_raw=gdf_slow_streets_sf_raw,
        gdf_bike_network_la_raw=gdf_bike_network_la_raw,
        gdf_bike_network_nyc_raw=gdf_bike_network_nyc_raw,
        gdf_bike_network_sea_raw=gdf_bike_network_sea_raw,
        gdf_multi_use_trails_sea_raw=gdf_multi_use_trails_sea_raw,
        baserow_manual_rows_sf_raw=baserow_manual_rows_sf_raw,
        baserow_manual_rows_la_raw=baserow_manual_rows_la_raw,
    )
