import os

import requests


def fetch_baserow_manual_projects_sf() -> list[dict]:
    base_url = "https://api.baserow.io/api/database/rows/table/{table_id}/?user_field_names=true"
    sf_table_id = os.getenv("BASEROW_SFA_BIKE_LANE_TRACKER_SF_TABLE_ID")

    token = os.getenv("BASEROW_SFA_BIKE_LANE_TRACKER_TOKEN")
    headers = {
        "Authorization": f"Token {token}",
    }

    print(
        f"[fetch][baserow_manual_projects_sf] Starting request to Baserow table_id={sf_table_id}..."
    )
    res_sf = requests.get(
        base_url.format(table_id=sf_table_id),
        headers=headers,
    )
    res_sf.raise_for_status()
    print("[fetch][baserow_manual_projects_sf] Request completed successfully.")
    rows_data_sf = res_sf.json().get("results", [])
    print(f"[fetch][baserow_manual_projects_sf] Loaded {len(rows_data_sf)} rows.")

    return rows_data_sf
