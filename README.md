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

## ETL (Python Modules)

This ETL flow fetches, processes, and writes data from relevant endpoints

#### Sources

| City                       | Table                                                                                                                                           | Source           | API                                                                                                                                    | Description                                                                                                                                                    | Output Schema(s)               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| San Francisco              | [MTA Bike Network Linear Features](https://data.sfgov.org/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data)                 | SF Data Portal   | [Socrata API](https://dev.socrata.com/foundry/data.sfgov.org/ygmz-vaxd)                                                                | San Franscisco bikeway dataset used for completed bikeway segment coverage.                                                                                    | Bike Network; Protected Totals |
| San Francisco              | [Slow Streets](https://data.sfgov.org/Transportation/Slow-Streets/hkz3-itiu/about_data)                                                         | SF Data Portal   | [Socrata API](https://dev.socrata.com/foundry/data.sfgov.org/hkz3-itiu)                                                                | San Francisco Slow Streets segments used to capture implemented and planned slow street projects.                                                              | Bike Network; Protected Totals |
| Los Angeles                | [City of Los Angeles Bikeways](https://geohub.lacity.org/datasets/ladot::city-of-los-angeles-bikeways-1/about)                                  | LA GeoHub        | [ArcGIS API Helper](https://geohub.lacity.org/datasets/ladot::city-of-los-angeles-bikeways-1/api)                                      | Los Angeles bikeway dataset used for completed bikeway segment coverage.                                                                                       | Bike Network; Protected Totals |
| Seattle                    | [Seattle Existing Bike Facilities](https://data-seattlecitygis.opendata.arcgis.com/datasets/SeattleCityGIS::sdot-bike-facilities/about?layer=2) | Seattle City GIS | [ArcGIS Feature Service](https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/SDOT_Bike_Facilities/FeatureServer/2/query) | Seattle bike facilities are used only to calculate city protected lane totals, and are not included in network output segment files.                           | Protected Totals               |
| Seattle                    | [Seattle Multi Use Trails](https://data-seattlecitygis.opendata.arcgis.com/datasets/SeattleCityGIS::sdot-bike-facilities/about?layer=1)         | Seattle City GIS | [ArcGIS Feature Service](https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/SDOT_Bike_Facilities/FeatureServer/1/query) | Seattle multi use trails are used only to calculate city protected lane totals, and are not included in network output segment files.                          | Protected Totals               |
| San Francisco; Los Angeles | [Custom In-Progress Project Table](https://baserow.io/database/434089/table/964704/1891281)                                                     | Baserow.io       | [REST API](https://baserow.io/api-docs/database/434089)                                                                                | Manually maintained table for yet-to-be-completed projects and project details. Manual edit process detailed at [BASEROW_EDITS.md](etl/docs/BASEROW_EDITS.md). | Bike Network                   |

#### Output Schemas

##### Bike Network

| Column Name       | Description                                                                                          | Data Type |
| ----------------- | ---------------------------------------------------------------------------------------------------- | --------- |
| source_id         | Unique segment identifier for the record from source file. Pair with `source` for unique identifier. | String    |
| street_name       | Primary street name for the segment                                                                  | String    |
| street_from       | Starting cross street                                                                                | String    |
| street_to         | Ending cross street                                                                                  | String    |
| project_name      | Name of project associated with street segment                                                       | String    |
| bikeway_class     | Bikeway classification value for the project                                                         | String    |
| completion_year   | Final or computed completion year of project                                                         | Number    |
| completion_month  | Month the segment was completed when available                                                       | Number    |
| status            | Project status mapped from the Baserow select field                                                  | String    |
| lane_miles        | Segment length in miles, counting both directions when applicable                                    | Number    |
| geometry          | Spatial geometry for the segment                                                                     | geometry  |
| city              | City data represents                                                                                 | String    |
| source            | Source system/category                                                                               | String    |
| source_updated_at | Last time source row was updated                                                                     |

##### Protected Lanes By Year

| Column Name                    | Description                                                                       | Data Type             |
| ------------------------------ | --------------------------------------------------------------------------------- | --------------------- |
| city                           | City represented by the grouped totals row.                                       | String                |
| completion_year                | Year used to group protected lane mileage totals.                                 | Number                |
| lane_miles                     | Total protected lane miles for that city and year.                                | Number                |
| lane_miles_per_100k_population | Protected lane miles normalized to $100{,}000$ population for that city and year. | Number                |
| source_updated_at              | Source dataset update timestamp propagated to the grouped totals record.          | String (ISO datetime) |

### Structure

- `etl/main.py`: thin entrypoint wrapper (`from src.main import run`)
- `etl/src/main.py`: ETL orchestration entrypoint
- `etl/src/config.py`: enums and shared constants
- `etl/src/fetchers/`: source data fetch
- `etl/src/transformers/`: job-oriented transforms
- `etl/src/transformers/bike_network/`: bike network transforms for SF and LA
- `etl/src/transformers/protected_totals/`: protected lane totals transforms for LA, SF, NYC, and SEA

### Output

Exports three static JSON files to `etl/data/final/`:

- `protectedBikewaysLosAngeles.final.json`
- `protectedBikewaysSanFrancisco.final.json`
- `protectedBikewaysTotals.final.json`

These files are added to the `frontend/src/data` folder on a monthly scheduled job, detailed by [.github/workflows/refresh_data.yml](.github/workflows/refresh_data.yml) and can be run manually at [here](https://github.com/streetsforall/bike-lane-tracker/actions/workflows/refresh-data.yml)

**Note:** Files that end with `.final.json` are ommitted from `prettier` formatting and are written in a readable, consistent format so that the workflow can properly detect changes.

### Setup

1. Install Poetry (one-time):

```bash
curl -sSL https://install.python-poetry.org | python3 -
```

_Note: Other methods available_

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

### Environment Variables

Set these before running in your `.env` file:

- `SOCRATA_APP_TOKEN` (optional, token directions [in Socrata docs](https://dev.socrata.com/docs/app-tokens.html))
- `BASEROW_SFA_BIKE_LANE_TRACKER_TOKEN` (required for Baserow, token instructions [in Baserow docs](https://baserow.io/user-docs/personal-api-tokens))
- `BASEROW_SFA_BIKE_LANE_TRACKER_SF_TABLE_ID` (required, from [Baserow API](https://baserow.io/api-docs/database/434089))
- `BASEROW_SFA_BIKE_LANE_TRACKER_LA_TABLE_ID` (required, from [Baserow API](https://baserow.io/api-docs/database/434089))

### Run

From the `etl/` directory:

```bash
npm run start
```

From the repo root, the same pipeline can be launched with:

```bash
npm run etl:start
```

### Automated Refresh Workflow

This repository includes a scheduled GitHub Actions workflow at `.github/workflows/refresh-data.yml`.

What it does:

1. Runs daily at `09:00 UTC (02:00 PDT)` (`schedule`) and can also be run manually (`workflow_dispatch`).
2. Installs Python + Poetry dependencies for `etl/`.
3. Runs the ETL pipeline with `poetry run python main.py`.
4. Syncs generated ETL outputs from `etl/data/final/` into `frontend/src/data/`.
5. Installs frontend dependencies and runs a production build check.
6. Commits and pushes only when generated data changed.

**Note:** Required repository secrets for the workflow are same for `etl/` secrets.

Manual trigger:

1. Go to `Actions` in GitHub.
2. Open `Refresh Data`.
3. Click `Run workflow`.

### Data Notes

Currently, bike segments are being grouped (on the front end) by the following fields (`street_name`, `status`, `completion_year`)
