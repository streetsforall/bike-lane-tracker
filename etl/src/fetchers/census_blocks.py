from __future__ import annotations
from typing import Optional

import geopandas as gpd
import pandas as pd
import requests
from tqdm import tqdm
import tempfile
import zipfile
import io
from pathlib import Path


# Census API endpoint for 2020 PL 94-171 redistricting data
CENSUS_API = "https://api.census.gov/data/2020/dec/pl"

def download_zip_to_gdf(url: str, label: str = "") -> gpd.GeoDataFrame:
    """Download a zipped shapefile from *url* and return as a GeoDataFrame."""
    resp = requests.get(url, stream=True, timeout=300)
    resp.raise_for_status()

    total = int(resp.headers.get("content-length", 0))
    buf = io.BytesIO()
    with tqdm(total=total, unit="B", unit_scale=True, desc=label or "download", leave=False) as pbar:
        for chunk in resp.iter_content(chunk_size=1 << 20):
            buf.write(chunk)
            pbar.update(len(chunk))

    buf.seek(0)
    zf = zipfile.ZipFile(buf)
    with tempfile.TemporaryDirectory() as tmpdir:
        zf.extractall(tmpdir)
        shp_files = list(Path(tmpdir).glob("*.shp"))
        if not shp_files:
            raise FileNotFoundError(f"No .shp file found inside {url}")
        gdf = gpd.read_file(shp_files[0], engine="pyogrio")
    return gdf


def fetch_tract_populations(
    state_fips: str,
    county_fips: str,
    api_key: Optional[str] = None,
) -> pd.DataFrame:
    """
    Query the Census API for total population (P1_001N) for every 2020
    census tract in *county_fips* within *state_fips*.

    Returns a DataFrame with columns: GEOID20, population.
    """
    print("  Fetching tract populations from Census API …", flush=True)

    params: dict = {
        "get": "P1_001N,GEO_ID",
        "for": "tract:*",
        "in": f"state:{state_fips} county:{county_fips}",
    }
    if api_key:
        params["key"] = api_key

    resp = requests.get(CENSUS_API, params=params, timeout=120)
    resp.raise_for_status()
    data = resp.json()

    header = data[0]  # ['P1_001N', 'GEO_ID', 'state', 'county', 'tract']
    rows = data[1:]

    df = pd.DataFrame(rows, columns=header)

    # GEO_ID from the API looks like "1400000US06037101110"
    # The last 11 digits are the standard tract GEOID (state+county+tract).
    df["GEOID20"] = df["GEO_ID"].str[-11:]
    df["population"] = pd.to_numeric(df["P1_001N"], errors="coerce").fillna(0).astype(int)

    print(f"    → {len(df):,} tracts retrieved from Census API", flush=True)
    return df[["GEOID20", "population"]]