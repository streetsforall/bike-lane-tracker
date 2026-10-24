from __future__ import annotations

import io
import json
import os
import tempfile
import time
import zipfile
from pathlib import Path

import geopandas as gpd
import pandas as pd
from shapely.validation import make_valid
from tqdm import tqdm

from src.clients import SESSION
from src.config import CRS, DATA_DIR_RAW, DATA_DIR_REFERENCE, City
from src.writers import write_city_census_blocks

CITY_CENSUS_PRESETS = {
    City.LOS_ANGELES.value: {
        "state_fips": "06",
        "county_fips": "037",
        "city_boundary_json_path": str(DATA_DIR_REFERENCE / "boundaryLosAngeles.json"),
    },
    City.SAN_FRANCISCO.value: {
        "state_fips": "06",
        "county_fips": "075",
        "city_boundary_json_path": str(DATA_DIR_REFERENCE / "boundarySanFrancisco.json"),
    },
}


def _download_to_buffer(url: str, label: str = "", params: dict | None = None) -> io.BytesIO:
    resp = SESSION.get(url, params=params, stream=True, timeout=300)
    resp.raise_for_status()

    total = int(resp.headers.get("content-length", 0))
    buf = io.BytesIO()
    with tqdm(
        total=total, unit="B", unit_scale=True, desc=label or "download", leave=False
    ) as pbar:
        for chunk in resp.iter_content(chunk_size=1 << 20):
            buf.write(chunk)
            pbar.update(len(chunk))

    buf.seek(0)
    return buf


def _download_zip_to_gdf(url: str, label: str = "") -> gpd.GeoDataFrame:
    """Download a zipped shapefile from *url* and return as a GeoDataFrame."""
    buf = _download_to_buffer(url, label)

    # census.gov's Cloudflare edge can cache a WAF "Request Rejected" HTML page
    # (served with HTTP 200) for a URL. A unique query string bypasses the cached
    # entry and reaches the origin.
    if not zipfile.is_zipfile(buf):
        print(f"[census][download] Non-zip response from {url}; retrying with cache-bust...")
        buf = _download_to_buffer(url, label, params={"cachebust": int(time.time())})

    if not zipfile.is_zipfile(buf):
        body_preview = buf.getvalue()[:300].decode("utf-8", errors="replace")
        raise RuntimeError(f"Expected a zip from {url}. Body preview: {body_preview!r}")

    zf = zipfile.ZipFile(buf)
    with tempfile.TemporaryDirectory() as tmpdir:
        zf.extractall(tmpdir)
        shp_files = list(Path(tmpdir).glob("*.shp"))
        if not shp_files:
            raise FileNotFoundError(f"No .shp file found inside {url}")
        gdf = gpd.read_file(shp_files[0], engine="pyogrio")
    return gdf


def _fetch_tract_populations(state_fips: str, county_fips: str) -> pd.DataFrame:
    """
    Query the Census API for total population (P1_001N) for every 2020
    census tract in *county_fips* within *state_fips*.

    Returns a DataFrame with columns: GEOID20, population.
    """
    print(f"[census][api] Fetching tract populations for county {county_fips}...")

    params: dict = {
        "get": "P1_001N,GEO_ID",
        "for": "tract:*",
        "in": f"state:{state_fips} county:{county_fips}",
    }

    api_key = os.getenv("CENSUS_API_KEY")
    if api_key:
        params["key"] = api_key

    resp = SESSION.get("https://api.census.gov/data/2020/dec/pl", params=params, timeout=120)
    resp.raise_for_status()

    # The Census API can occasionally return plain-text error pages with HTTP 200.
    # Parse JSON defensively so failures include enough context to debug quickly.
    try:
        data = resp.json()
    except json.JSONDecodeError as exc:
        body_preview = resp.text.strip().replace("\n", " ")[:300]
        content_type = resp.headers.get("content-type", "unknown")
        raise RuntimeError(
            "Census API returned a non-JSON response "
            f"(content-type: {content_type}). Body preview: {body_preview!r}"
        ) from exc

    if not isinstance(data, list) or not data:
        body_preview = resp.text.strip().replace("\n", " ")[:300]
        raise RuntimeError(
            "Census API returned an unexpected payload format. "
            f"Expected a non-empty list, got {type(data).__name__}. "
            f"Body preview: {body_preview!r}"
        )

    if isinstance(data[0], dict) and "error" in data[0]:
        raise RuntimeError(f"Census API error: {data[0]['error']}")

    header = data[0]  # ['P1_001N', 'GEO_ID', 'state', 'county', 'tract']
    rows = data[1:]

    df = pd.DataFrame(rows, columns=header)

    # GEO_ID from the API looks like "1400000US06037101110"
    # The last 11 digits are the standard tract GEOID (state+county+tract).
    df["GEOID20"] = df["GEO_ID"].str[-11:]
    df["population"] = pd.to_numeric(df["P1_001N"], errors="coerce").fillna(0).astype(int)

    print(f"[census][api] Loaded {len(df):,} tracts.")
    return df[["GEOID20", "population"]]


def _build_city_tracts(
    county_fips: str,
    boundary_path: str,
    tracts_raw: gpd.GeoDataFrame,
    tract_populations: pd.DataFrame,
) -> gpd.GeoDataFrame:
    # Step 1: Load the city boundary
    city_boundary_gdf = gpd.read_file(boundary_path)
    city_boundary = city_boundary_gdf.to_crs(CRS.PROJECTED.value).geometry.union_all()
    city_boundary = make_valid(city_boundary)

    # Step 2: Filter to the target county
    tracts = tracts_raw[tracts_raw["COUNTYFP"] == county_fips].copy()
    tracts = tracts.to_crs(CRS.PROJECTED.value)
    # The state-level tract shapefile uses "GEOID" (not "GEOID20").
    if "GEOID" in tracts.columns and "GEOID20" not in tracts.columns:
        tracts = tracts.rename(columns={"GEOID": "GEOID20"})
    if "TRACTCE" in tracts.columns and "TRACTCE20" not in tracts.columns:
        tracts = tracts.rename(columns={"TRACTCE": "TRACTCE20"})
    if "NAME" in tracts.columns and "NAME20" not in tracts.columns:
        tracts = tracts.rename(columns={"NAME": "NAME20"})
    if "STATEFP" in tracts.columns and "STATEFP20" not in tracts.columns:
        tracts = tracts.rename(columns={"STATEFP": "STATEFP20"})
    if "COUNTYFP" in tracts.columns and "COUNTYFP20" not in tracts.columns:
        tracts = tracts.rename(columns={"COUNTYFP": "COUNTYFP20"})

    # Step 3: Merge with tract-level population
    tracts = tracts.merge(tract_populations, on="GEOID20", how="left")
    tracts["population"] = tracts["population"].fillna(0).astype(int)

    # Step 4: Intersect with city boundary, compute area fractions
    tracts["tract_area_m2"] = tracts.geometry.area

    tracts_in_city = gpd.clip(tracts, city_boundary).copy()
    tracts_in_city["clipped_area_m2"] = tracts_in_city.geometry.area
    tracts_in_city["area_fraction"] = (
        tracts_in_city["clipped_area_m2"] / tracts_in_city["tract_area_m2"]
    ).clip(0, 1)
    tracts_in_city["prorated_population"] = (
        tracts_in_city["population"] * tracts_in_city["area_fraction"]
    ).round(1)

    return tracts_in_city


def build_and_cache_census_data(city: str) -> Path:
    """Download, process, and cache census tract data for *city*. Returns the cache path."""
    city_camel = city.replace(" ", "")
    cache_path = DATA_DIR_RAW / f"censusData{city_camel}.json"

    if cache_path.exists():
        print(f"[census][cache] Using cached census data: {cache_path}")
        return cache_path

    tracts_raw = _download_zip_to_gdf(
        "https://www2.census.gov/geo/tiger/TIGER2020/TRACT/tl_2020_06_tract.zip",
        label="CA tracts (TIGER 2020)",
    )
    tract_populations = _fetch_tract_populations(
        CITY_CENSUS_PRESETS[city]["state_fips"],
        CITY_CENSUS_PRESETS[city]["county_fips"],
    )
    city_tracts = _build_city_tracts(
        county_fips=CITY_CENSUS_PRESETS[city]["county_fips"],
        boundary_path=CITY_CENSUS_PRESETS[city]["city_boundary_json_path"],
        tracts_raw=tracts_raw,
        tract_populations=tract_populations,
    )

    output_path = write_city_census_blocks(
        city_tracts,
        file_name=f"censusData{city_camel}.json",
        output_dir=DATA_DIR_RAW,
    )
    print(f"[census][write] Wrote census data for {city} to {output_path}")
    return Path(output_path)
