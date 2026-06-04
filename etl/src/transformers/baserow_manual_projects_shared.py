import json

import geopandas as gpd
import pandas as pd
from shapely.geometry import shape

from src.config import DESIRED_DIMENSIONS, Source


# handles both direct geometry objects and FeatureCollection with nested geometry
def clean_geometry_input(geom_raw):
    if isinstance(geom_raw, str):
        geom_raw = geom_raw.strip()
        geom_raw = (
            geom_raw.replace("\u201c", '"')
            .replace("\u201d", '"')
            .replace("\u2018", "'")
            .replace("\u2019", "'")
        )

        if geom_raw.startswith("{") and geom_raw.endswith("}"):
            try:
                geom_obj = json.loads(geom_raw)

                # Check if it's a FeatureCollection - extract geometry from first feature
                if isinstance(geom_obj, dict) and geom_obj.get("type") == "FeatureCollection":
                    features = geom_obj.get("features", [])
                    if features and len(features) > 0:
                        geom_obj = features[0].get("geometry")

                # if there is no type but there is coordinates. infer type by coordinates structure
                if (
                    isinstance(geom_obj, dict)
                    and "coordinates" in geom_obj
                    and "type" not in geom_obj
                ):
                    coords = geom_obj["coordinates"]
                    if isinstance(coords, list):
                        if all(
                            isinstance(c, list)
                            and len(c) == 2
                            and all(isinstance(coord, (int, float)) for coord in c)
                            for c in coords
                        ):
                            geom_obj["type"] = "LineString"
                        elif all(
                            isinstance(c, list)
                            and len(c) > 0
                            and isinstance(c[0], list)
                            and len(c[0]) == 2
                            and all(isinstance(coord, (int, float)) for coord in c[0])
                            for c in coords
                        ):
                            geom_obj["type"] = "MultiLineString"

                return shape(geom_obj)
            except (json.JSONDecodeError, AttributeError, TypeError, ValueError):
                print(f"Error parsing geometry: {geom_raw}")
                raise
    return None


def transform_baserow_manual_projects_by_city(
    rows_data: list[dict], city: str
) -> tuple[gpd.GeoDataFrame, pd.DataFrame]:
    flat_records = []
    row_errors = []

    for rec in rows_data:
        try:
            geom_raw = rec.get("geometry")
            geom = clean_geometry_input(geom_raw)

            if geom is not None and not geom.is_empty:
                base_miles = (
                    gpd.GeoSeries([geom], crs="EPSG:4326").to_crs("EPSG:26910").length.iloc[0]
                    / 1609.344
                )
                multiplier = 2.0 if bool(rec.get("two_way")) else 1.0
                lane_miles = round(base_miles * multiplier, 5)
            else:
                lane_miles = pd.NA

            flat_records.append(
                {
                    "source_id": rec.get("id"),
                    "street_name": rec.get("street_name"),
                    "street_from": rec.get("street_from"),
                    "street_to": rec.get("street_to"),
                    "project_name": rec.get("project_name"),
                    "project_url": rec.get("project_url"),
                    "bikeway_class": (rec.get("bikeway_class") or {}).get("value"),
                    "completion_year": pd.NA,
                    "completion_month": pd.NA,
                    "status": (rec.get("status") or {}).get("value"),
                    "lane_miles": lane_miles,
                    "geometry": geom,
                    "city": city,
                    "source": Source.BASEROW.value,
                    "source_updated_at": rec.get("updated_at"),
                }
            )
        except Exception as exc:
            row_errors.append(
                {
                    "source_id": rec.get("id"),
                    "error": str(exc),
                }
            )

    # Build intermediate table with predictable columns even when empty
    df_baserow_manual_raw = pd.DataFrame(flat_records).reindex(
        columns=DESIRED_DIMENSIONS, fill_value=pd.NA
    )
    df_row_errors = pd.DataFrame(row_errors)

    # Build GeoDataFrame in EPSG:4326 (source coordinates are lon/lat)
    gdf_baserow_manual_stage = gpd.GeoDataFrame(
        df_baserow_manual_raw, geometry="geometry", crs="EPSG:4326"
    )

    # Coerce timestamps and store as ISO-like strings for downstream JSON output.
    gdf_baserow_manual_stage["source_updated_at"] = (
        pd.to_datetime(gdf_baserow_manual_stage["source_updated_at"], utc=True, errors="coerce")
        .dt.tz_localize(None)
        .dt.strftime("%Y-%m-%dT%H:%M:%S")
    )

    return gdf_baserow_manual_stage, df_row_errors
