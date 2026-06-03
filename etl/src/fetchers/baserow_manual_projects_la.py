import os

import requests


def fetch_baserow_manual_projects_la() -> list[dict]:
    base_url = "https://api.baserow.io/api/database/rows/table/{table_id}/?user_field_names=true"
    la_table_id = os.getenv("BASEROW_SFA_BIKE_LANE_TRACKER_LA_TABLE_ID")

    token = os.getenv("BASEROW_SFA_BIKE_LANE_TRACKER_TOKEN")
    headers = {
        "Authorization": f"Token {token}",
    }

    print(
        f"[fetch][baserow_manual_projects_la] Starting request to Baserow table_id={la_table_id}..."
    )
    res_la = requests.get(
        base_url.format(table_id=la_table_id),
        headers=headers,
    )
    res_la.raise_for_status()
    print("[fetch][baserow_manual_projects_la] Request completed successfully.")
    rows_data_la = res_la.json().get("results", [])
    print(f"[fetch][baserow_manual_projects_la] Loaded {len(rows_data_la)} rows.")

    return rows_data_la
