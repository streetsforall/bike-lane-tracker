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

1. Install Poetry (one-time):

```bash
curl -sSL https://install.python-poetry.org | python3 -
```

2. Install ETL dependencies:

```bash
cd etl
poetry install
```

3. Enter the virtual environment (optional):

```bash
poetry shell
```

You can also run commands without entering a shell by using `poetry run ...`.

## Environment Variables

Set these before running in your `.env` file:

- `SOCRATA_APP_TOKEN` (optional, recommended)
- `SFA_BIKE_LANE_TRACKER_TOKEN` (required for Baserow)
- `SFA_BIKE_LANE_TRACKER_SF_TABLE_ID` (required)
- `SFA_BIKE_LANE_TRACKER_LA_TABLE_ID` (required)

## Run

From the `etl/` directory:

```bash
npm run start
```

From the repo root, the same pipeline can be launched with:

```bash
npm run etl:start
```

## Notebook

From the `etl/` directory:

```bash
npm run notebook
```

## Output

Exports are written to `etl/data/final/`:

- `protectedBikewaysAll.final.json`
