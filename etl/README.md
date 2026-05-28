# ETL (Python Modules)

This ETL flow is a direct reorganization of logic from the notebook into Python modules.
No new business logic was introduced in this step.

## Structure

- `main.py`: thin entrypoint wrapper (`from src.main import run`)
- `src/main.py`: ETL pipeline entrypoint
- `src/config.py`: enums and shared constants
- `src/fetchers/`: source data fetch logic
- `src/transformers/`: source transforms, combine/filter, export

## Setup

1. Create and activate the ETL-local virtual environment:

```bash
cd etl
python3 -m venv .venv
source .venv/bin/activate
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

## Environment Variables

Set these before running in your .env file:

- `SOCRATA_APP_TOKEN` (optional, recommended)
- `SFA_BIKE_LANE_TRACKER_TOKEN` (required for Baserow)
- `SFA_BIKE_LANE_TRACKER_SF_TABLE_ID` (required)
- `SFA_BIKE_LANE_TRACKER_LA_TABLE_ID` (required)

Example:

## Run

From the `etl/` directory:

```bash
./.venv/bin/python main.py
```

## Output

Exports are written to `etl/data/final/`:

- `protectedBikewaysAll.final.json`
