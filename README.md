# Project Notes

## Repository Layout

- `frontend/`: React + TypeScript + Vite application code (previously at repo root)
- `etl/`: ETL notebooks, docs, and data-processing assets

This repository uses npm workspaces with package-local commands.

## Frontend Node Version

- Node version is pinned via repo-root `.nvmrc`.
- Run `nvm use` at repo root (or inside `frontend/`) before any npm command.
- Engine requirements are enforced via `frontend/package.json` (`engines`) and repo-root `.npmrc` (`engine-strict=true`).

Run frontend commands from `frontend/`:

- `cd frontend && nvm use && npm run dev`
- `cd frontend && nvm use && npm run build`
- `cd frontend && nvm use && npm run lint`
- `cd frontend && nvm use && npm run preview`

## ETL Poetry Setup

Install Poetry (one-time):

- `curl -sSL https://install.python-poetry.org | python3 -`

Install ETL dependencies:

- `cd etl && poetry install`

Run ETL pipeline:

- `npm run etl:start`
- or `cd etl && npm run start`

Run ETL notebook:

- `cd etl && npm run notebook`

Environment variables used by ETL:

- `SOCRATA_APP_TOKEN` (optional, recommended)
- `SFA_BIKE_LANE_TRACKER_TOKEN` (required for Baserow)
- `SFA_BIKE_LANE_TRACKER_SF_TABLE_ID` (required)
- `SFA_BIKE_LANE_TRACKER_LA_TABLE_ID` (required)

## Data Notes

Currently, bike segments are being grouped on the following fields (`street_name`, `status`, `completion_year`)
