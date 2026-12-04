import json

import geopandas as gpd
import pandas as pd
from shapely.geometry import shape

from src.config import CRS, City

from .constants import (
    COLUMNS_NETWORK,
    STREET_SUFFIX_MAP,
    BikewayClass,
    CompletionType,
    Source,
    Status,
)


def normalize_columns(gdf_combined: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    # Enforce canonical ETL output columns and order.
    gdf = gdf_combined.copy()
    gdf = gdf.reindex(columns=COLUMNS_NETWORK, fill_value=pd.NA)  # pyright: ignore[reportArgumentType]

    return gdf


def normalize_street_suffix(street_name):
    """Normalizes a street's trailing suffix (e.g. "BL" -> "BLVD") so the same
    street reported with different abbreviations maps to one canonical name."""
    if pd.isna(street_name):
        return street_name

    tokens = street_name.split(" ")
    last_token = tokens[-1].rstrip(".")
    if last_token in STREET_SUFFIX_MAP:
        tokens[-1] = STREET_SUFFIX_MAP[last_token]

    return " ".join(tokens)


def classify_completion(
    install_year: pd.Series, update_year: pd.Series
) -> tuple[pd.Series, pd.Series]:
    """Returns (completion_type, is_upgrade). A segment is an upgrade only when both
    years are known and the update came in a later year than the install."""
    is_upgrade = install_year.notna() & update_year.notna() & (update_year > install_year)
    completion_type = is_upgrade.map(
        {True: CompletionType.UPGRADE.value, False: CompletionType.NEW.value}
    )
    return completion_type, is_upgrade


def normalize_values(gdf_combined: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf = gdf_combined.copy()

    # If 'street_name' is missing and bikeway_class is "I" fill "BIKE PATH" else fill "UNLABELED"
    gdf["street_name"] = gdf.apply(
        lambda row: (
            "BIKE PATH"
            if pd.isna(row["street_name"]) and row["bikeway_class"] == BikewayClass.CLASS_I.value
            else "UNLABELED"
            if pd.isna(row["street_name"])
            else row["street_name"]
        ),
        axis=1,
    )

    for street_column in ["street_name", "street_from", "street_to"]:
        gdf[street_column] = gdf[street_column].str.upper()
        gdf[street_column] = gdf[street_column].apply(normalize_street_suffix)

    return gdf


def normalize_types(gdf_combined: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf = gdf_combined.copy()

    gdf["source_id"] = gdf["source_id"].astype("string")

    # Update Data Types - coerce errors
    gdf["completion_year"] = pd.to_numeric(gdf["completion_year"], errors="coerce").astype("Int64")
    for date_column in [
        "completion_month",
        "install_year",
        "install_month",
        "upgrade_year",
        "completion_year",
        "upgrade_month",
    ]:
        gdf[date_column] = pd.to_numeric(gdf[date_column], errors="coerce").astype("Int64")
    gdf["lane_miles"] = pd.to_numeric(gdf["lane_miles"], errors="coerce").astype("float").round(5)

    # Normalize timestamps to JSON-safe ISO-like strings across all sources/cities.
    gdf["source_updated_at"] = (
        pd.to_datetime(gdf["source_updated_at"], utc=True, errors="coerce")
        .dt.tz_localize(None)
        .dt.strftime("%Y-%m-%dT%H:%M:%S")
    )

    return gdf


def normalize_bike_network(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf_proc = normalize_columns(gdf)
    gdf_proc = normalize_values(gdf_proc)
    gdf_proc = normalize_types(gdf_proc)
    gdf_proc = filter_protected(gdf_proc)
    gdf_stage = sort_network_rows_deterministic(gdf_proc)

    return gdf_stage


def sort_network_rows_deterministic(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf_sorted = gdf.copy()
    gdf_sorted["_geometry_sort_key"] = gdf_sorted.geometry.to_wkt()

    gdf_sorted = gdf_sorted.sort_values(
        by=["street_name", "_geometry_sort_key"],
        kind="mergesort",
        na_position="last",
    )

    # TODO: formal id column

    return gdf_sorted.drop(columns="_geometry_sort_key")


def filter_protected(gdf_combined: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """Filters for protected bike lanes (class I, IV, and safe street), plus gap
    projects, which are allowed through regardless of bikeway_class since their
    Baserow rows may not have one filled in."""
    is_protected_class = gdf_combined["bikeway_class"].isin(
        [
            BikewayClass.CLASS_I.value,
            BikewayClass.CLASS_IV.value,
            BikewayClass.SLOW_STREET.value,
        ]
    )
    is_gap = gdf_combined["status"] == Status.GAP.value
    return gdf_combined[is_protected_class | is_gap]


def clean_geometry_input(geom_raw):
    """Cleans and normalizes raw geometry input from Baserow tables for bike network segments."""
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

                # Check if it's a FeatureCollection - combine all features' geometries
                if isinstance(geom_obj, dict) and geom_obj.get("type") == "FeatureCollection":
                    features = geom_obj.get("features", [])
                    geometries = [f.get("geometry") for f in features if f.get("geometry")]
                    if len(geometries) == 1:
                        geom_obj = geometries[0]
                    elif len(geometries) > 1:
                        line_coords = [
                            g["coordinates"] for g in geometries if g.get("type") == "LineString"
                        ]
                        geom_obj = {"type": "MultiLineString", "coordinates": line_coords}
                    else:
                        return None

                # if there is no type but there are coordinates. infer type by coordinates structure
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


def transform_socrata_bikeways_sf(gdf_network_sf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """
    Transforms the raw Socrata bikeways data for San Francisco into a standardized
    format, described by COLUMNS_NETWORK.
    """
    # add and calculate columns
    gdf_network_sf_proc = gdf_network_sf.copy()

    gdf_network_sf_proc["project_name"] = None
    gdf_network_sf_proc["project_url"] = None

    # map facility type to bikeway class using string matching
    gdf_network_sf_proc["bikeway_class"] = (
        gdf_network_sf_proc["facility_t"]
        .str.strip()
        .str.lower()
        .map(
            {
                "class i": BikewayClass.CLASS_I.value,
                "class ii": BikewayClass.CLASS_II.value,
                "class iii": BikewayClass.CLASS_III.value,
                "class iv": BikewayClass.CLASS_IV.value,
            }
        )
    )

    # temp float columns to calculate completion year and month
    gdf_network_sf_proc["temp_float_install_yr"] = pd.to_numeric(
        gdf_network_sf_proc["install_yr"], errors="coerce"
    )
    gdf_network_sf_proc["temp_float_update_yr"] = pd.to_numeric(
        gdf_network_sf_proc["update_yr"], errors="coerce"
    )
    gdf_network_sf_proc["temp_float_install_mo"] = pd.to_numeric(
        gdf_network_sf_proc["install_mo"], errors="coerce"
    )
    gdf_network_sf_proc["temp_float_update_mo"] = pd.to_numeric(
        gdf_network_sf_proc["update_mo"], errors="coerce"
    )
    gdf_network_sf_proc["completion_year"] = gdf_network_sf_proc[
        ["temp_float_install_yr", "temp_float_update_yr"]
    ].max(axis=1)
    gdf_network_sf_proc["completion_month"] = gdf_network_sf_proc.apply(
        lambda row: (
            row["temp_float_update_mo"]
            if row["temp_float_update_yr"] > row["temp_float_install_yr"]
            else row["temp_float_install_mo"]
        ),
        axis=1,
    )

    # SF uses 0 for an unknown year/month
    install_yr = gdf_network_sf_proc["temp_float_install_yr"].where(lambda yr: yr > 0)
    update_yr = gdf_network_sf_proc["temp_float_update_yr"].where(lambda yr: yr > 0)
    install_mo = gdf_network_sf_proc["temp_float_install_mo"].where(lambda mo: mo > 0)
    update_mo = gdf_network_sf_proc["temp_float_update_mo"].where(lambda mo: mo > 0)

    gdf_network_sf_proc["completion_type"], is_upgrade = classify_completion(install_yr, update_yr)
    gdf_network_sf_proc["install_year"] = install_yr
    gdf_network_sf_proc["install_month"] = install_mo.where(install_yr.notna())
    gdf_network_sf_proc["upgrade_year"] = update_yr.where(is_upgrade)
    gdf_network_sf_proc["upgrade_month"] = update_mo.where(is_upgrade)

    gdf_network_sf_proc["source"] = Source.BIKE_NETWORK.value
    gdf_network_sf_proc["status"] = Status.COMPLETE.value
    gdf_network_sf_proc["city"] = City.SAN_FRANCISCO.value
    gdf_network_sf_proc["source_updated_at"] = gdf_network_sf_proc["data_loaded_at"]

    # rename columns for union
    gdf_network_sf_stage = gdf_network_sf_proc.rename(
        columns={
            "objectid": "source_id",
            "streetname": "street_name",
            "from_st": "street_from",
            "to_st": "street_to",
            "length": "lane_miles",
        }
    )

    gdf_network_sf_stage = gpd.GeoDataFrame(
        gdf_network_sf_stage, geometry="geometry", crs=CRS.OUTPUT.value
    )
    return gdf_network_sf_stage


def map_status_slow_streets(row: pd.Series):
    """Maps slow street status to bike-lane-tracker status values."""
    status = row["status"]
    if pd.isnull(status):
        return status

    status_lower = status.lower()
    if status_lower == "implemented":
        return Status.COMPLETE.value
    if status_lower == "planned":
        return Status.PLANNING.value
    return status


def transform_socrata_slow_streets_sf(gdf_slow_streets_sf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    """
    Transforms the raw Socrata slow streets data for San Francisco into a standardized format,
    described by COLUMNS_NETWORK.
    """

    # add columns
    gdf_slow_streets_sf_proc = gdf_slow_streets_sf.copy()

    gdf_slow_streets_sf_proc["project_name"] = None
    gdf_slow_streets_sf_proc["project_url"] = None
    gdf_slow_streets_sf_proc["bikeway_class"] = BikewayClass.SLOW_STREET.value

    # install_date from string to datetime
    gdf_slow_streets_sf_proc["install_date_type_temp"] = pd.to_datetime(
        gdf_slow_streets_sf_proc["install_date"], errors="coerce"
    )
    gdf_slow_streets_sf_proc["completion_year"] = gdf_slow_streets_sf_proc[
        "install_date_type_temp"
    ].dt.year
    gdf_slow_streets_sf_proc["completion_month"] = gdf_slow_streets_sf_proc[
        "install_date_type_temp"
    ].dt.month
    gdf_slow_streets_sf_proc["completion_type"] = CompletionType.NEW.value
    gdf_slow_streets_sf_proc["install_year"] = gdf_slow_streets_sf_proc["completion_year"]
    gdf_slow_streets_sf_proc["install_month"] = gdf_slow_streets_sf_proc["completion_month"]
    gdf_slow_streets_sf_proc["source"] = Source.SLOW_STREETS.value
    gdf_slow_streets_sf_proc["status"] = gdf_slow_streets_sf_proc.apply(
        map_status_slow_streets, axis=1
    )
    gdf_slow_streets_sf_proc["city"] = City.SAN_FRANCISCO.value
    gdf_slow_streets_sf_proc["source_updated_at"] = gdf_slow_streets_sf_proc["data_loaded_at"]

    # rename columns for union
    gdf_slow_streets_sf_stage = gdf_slow_streets_sf_proc.rename(
        columns={
            "objectid": "source_id",
            "streetname": "street_name",
            "f_st": "street_from",
            "t_st": "street_to",
            "length": "lane_miles",
        }
    )

    gdf_slow_streets_sf_stage = gpd.GeoDataFrame(
        gdf_slow_streets_sf_stage, geometry="geometry", crs=CRS.OUTPUT.value
    )
    return gdf_slow_streets_sf_stage


def transform_bike_network_sf(
    network_raw: gpd.GeoDataFrame,
    slow_streets_raw: gpd.GeoDataFrame,
    baserow_manual_raw: list[dict],
) -> gpd.GeoDataFrame:
    gdf_bike_network_sf_transformed = transform_socrata_bikeways_sf(network_raw)
    gdf_slow_streets_sf_transformed = transform_socrata_slow_streets_sf(slow_streets_raw)
    gdf_baserow_manual_sf_transformed = transform_baserow_manual_projects_by_city(
        baserow_manual_raw, City.SAN_FRANCISCO.value
    )

    gdf_union_sf = gpd.GeoDataFrame(
        pd.concat(
            [
                gdf_bike_network_sf_transformed,
                gdf_slow_streets_sf_transformed,
                gdf_baserow_manual_sf_transformed,
            ],
            ignore_index=True,
        ),
        geometry="geometry",
        crs=CRS.OUTPUT.value,
    )

    gdf_normalized_sf = normalize_bike_network(gdf_union_sf)

    return gdf_normalized_sf


def transform_baserow_manual_projects_by_city(rows_data: list[dict], city: str) -> gpd.GeoDataFrame:
    """
    Transforms raw Baserow manual project data for a specific city into a
    standardized GeoDataFrame format, described by COLUMNS_NETWORK.
    """
    flat_records = []
    row_errors = []

    for rec in rows_data:
        try:
            geom_raw = rec.get("geometry")
            geom = clean_geometry_input(geom_raw)

            if geom is not None and not geom.is_empty:
                base_miles = (
                    gpd.GeoSeries([geom], crs=CRS.OUTPUT.value).to_crs("EPSG:26910").length.iloc[0]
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
                    "project_notes": rec.get("project_notes"),
                    "bikeway_class": (rec.get("bikeway_class") or {}).get("value"),
                    "completion_year": pd.NA,
                    "completion_month": pd.NA,
                    # SF's table has an "Upgrade" checkbox; LA's doesn't yet
                    "completion_type": (
                        CompletionType.UPGRADE.value
                        if rec.get("upgrade")
                        else CompletionType.NEW.value
                    ),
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
        columns=COLUMNS_NETWORK,
        fill_value=pd.NA,  # pyright: ignore[reportArgumentType]
    )
    if row_errors:
        print(
            f"[transform][baserow][{city}] Encountered {len(row_errors)} row error(s).",
        )
        for row_error in row_errors:
            print(
                (
                    f"[transform][baserow][{city}] source_id={row_error.get('source_id')} "
                    f"error={row_error.get('error')}"
                ),
            )

    # Build GeoDataFrame in EPSG:4326 (source coordinates are lon/lat)
    gdf_baserow_manual_stage = gpd.GeoDataFrame(
        df_baserow_manual_raw, geometry="geometry", crs=CRS.OUTPUT.value
    )

    # Coerce timestamps and store as ISO-like strings for downstream JSON output.
    gdf_baserow_manual_stage["source_updated_at"] = (
        pd.to_datetime(gdf_baserow_manual_stage["source_updated_at"], utc=True, errors="coerce")
        .dt.tz_localize(None)
        .dt.strftime("%Y-%m-%dT%H:%M:%S")
    )

    return gdf_baserow_manual_stage


def transform_arcgis_bikeways_la(gdf_network_la: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    # add columns
    gdf_network_la_stage = gdf_network_la.copy()

    # map input: 1, 2, 3, 4 to output: I, II, III, IV
    gdf_network_la_stage["bikeway_class"] = gdf_network_la_stage["class"].map(
        {
            1: BikewayClass.CLASS_I.value,
            2: BikewayClass.CLASS_II.value,
            3: BikewayClass.CLASS_III.value,
            4: BikewayClass.CLASS_IV.value,
        }
    )
    gdf_network_la_stage["project_url"] = None  # no project url in source, set to null

    # epoch unit time timestamp to datetime
    gdf_network_la_stage["install_date_type_temp"] = pd.to_datetime(
        gdf_network_la_stage["install_da"], errors="coerce", unit="ms"
    )
    gdf_network_la_stage["update_date_type_temp"] = pd.to_datetime(
        gdf_network_la_stage["update_date"], errors="coerce", unit="ms"
    )
    install_dates = gdf_network_la_stage["install_date_type_temp"]
    update_dates = gdf_network_la_stage["update_date_type_temp"]

    # LA's project_type is the source of truth for new vs. upgrade when present
    project_type = gdf_network_la_stage["project_type"].str.strip().str.upper()
    is_typed_upgrade = project_type == "UPGRADE"
    is_typed_new = project_type.isin(["NEW", "NEW/UPGRADE"])
    is_typed = is_typed_upgrade | is_typed_new

    fallback_completion_dates = pd.concat([install_dates, update_dates], axis=1).max(axis=1)
    completion_dates = install_dates.where(is_typed, fallback_completion_dates)
    gdf_network_la_stage["completion_year"] = completion_dates.dt.year
    gdf_network_la_stage["completion_month"] = completion_dates.dt.month

    _, is_fallback_upgrade = classify_completion(install_dates.dt.year, update_dates.dt.year)
    is_fallback_upgrade = is_fallback_upgrade & ~is_typed
    is_upgrade = is_typed_upgrade | is_fallback_upgrade
    gdf_network_la_stage["completion_type"] = is_upgrade.map(
        {True: CompletionType.UPGRADE.value, False: CompletionType.NEW.value}
    )

    # For typed upgrades install_da is the upgrade date; the original install date
    # is not in the source.
    gdf_network_la_stage["install_year"] = install_dates.dt.year.where(~is_typed_upgrade)
    gdf_network_la_stage["install_month"] = install_dates.dt.month.where(~is_typed_upgrade)
    upgrade_dates = install_dates.where(is_typed_upgrade, update_dates).where(is_upgrade)
    gdf_network_la_stage["upgrade_year"] = upgrade_dates.dt.year
    gdf_network_la_stage["upgrade_month"] = upgrade_dates.dt.month

    # constants
    gdf_network_la_stage["source"] = Source.BIKE_NETWORK.value
    gdf_network_la_stage["status"] = Status.COMPLETE.value
    gdf_network_la_stage["city"] = City.LOS_ANGELES.value

    # hardcode updated at to an ISO-like string value
    gdf_network_la_stage["source_updated_at"] = "2026-02-19T00:00:00"

    # rename columns for union
    gdf_network_la_stage = gdf_network_la_stage.rename(
        columns={
            "objectid": "source_id",
            "st_name": "street_name",
            "st_from": "street_from",
            "st_to": "street_to",
        }
    )

    gdf_network_la_stage = gpd.GeoDataFrame(
        gdf_network_la_stage, geometry="geometry", crs=CRS.OUTPUT.value
    )
    return gpd.GeoDataFrame(gdf_network_la_stage, geometry="geometry", crs=CRS.OUTPUT.value)


def transform_bike_network_la(
    network_raw: gpd.GeoDataFrame, baserow_manual_raw: list[dict]
) -> gpd.GeoDataFrame:
    gdf_bike_network_la_transformed = transform_arcgis_bikeways_la(network_raw)
    gdf_baserow_manual_la_transformed = transform_baserow_manual_projects_by_city(
        baserow_manual_raw, City.LOS_ANGELES.value
    )

    gdf_union_la = gpd.GeoDataFrame(
        pd.concat(
            [gdf_bike_network_la_transformed, gdf_baserow_manual_la_transformed], ignore_index=True
        ),
        geometry="geometry",
        crs=CRS.OUTPUT.value,
    )

    gdf_normalized_la = normalize_bike_network(gdf_union_la)

    return gdf_normalized_la
