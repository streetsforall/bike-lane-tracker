import json
import os

import geopandas as gpd
import pandas as pd

CITY_OUTPUT_FILE_NAMES = {
    "Los Angeles": "protectedBikewaysLosAngeles.final.json",
    "San Francisco": "protectedBikewaysSanFrancisco.final.json",
}


def export_protected_totals(
    df_export_la: pd.DataFrame,
    df_export_sf: pd.DataFrame,
    df_export_nyc: pd.DataFrame,
    df_export_sea: pd.DataFrame,
    output_dir: str = "data/final",
) -> None:
    os.makedirs(output_dir, exist_ok=True)

    df_export_all = pd.concat(
        [
            df_export_la,
            df_export_sf,
            df_export_nyc,
            df_export_sea,
        ],
        ignore_index=True,
    )

    json_path = os.path.join(output_dir, "protectedBikewaysTotals.final.json")
    protected_totals = df_export_all.to_dict(orient="records")

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(protected_totals, f, ensure_ascii=False, indent=2, sort_keys=True)
        f.write("\n")

    print(f"Exported JSON (Protected Totals): {json_path}")


def export_city_protected_network(
    gdf: gpd.GeoDataFrame, city: str, output_dir: str = "data/final"
) -> None:

    os.makedirs(output_dir, exist_ok=True)

    if city not in CITY_OUTPUT_FILE_NAMES:
        supported_cities = ", ".join(CITY_OUTPUT_FILE_NAMES.keys())
        raise ValueError(f"Unsupported city '{city}'. Expected one of: {supported_cities}.")

    json_path = os.path.join(output_dir, CITY_OUTPUT_FILE_NAMES[city])
    gdf_export = gpd.GeoDataFrame(gdf.copy(), geometry="geometry", crs="EPSG:4326")

    # write GeoJSON with pretty formatting for data refresh yml workflow
    geojson = json.loads(gdf_export.to_json(sort_keys=True))
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(geojson, f, indent=2, sort_keys=True, ensure_ascii=False)
        f.write("\n")

    print(f"Exported JSON ({city}): {json_path}")
