import os

TRACKING_START_YEAR = 2022
TRACKING_END_YEAR = 2026

COLUMNS_PROTECTED_TOTALS = [
    "city",
    "completion_year",
    "lane_miles",
    "lane_miles_per_100k_population",
    "updated_at",
]

POPULATION_ADJUSTMENT_FACTOR = 100000

# Environment variables, read once at import
BASEROW_PROTECTED_TOTALS_TABLE_ID = os.getenv(
    "BASEROW_SFA_BIKE_LANE_TRACKER_PROTECTED_TOTALS_TABLE_ID"
)
