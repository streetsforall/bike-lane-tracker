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

The ETL app in `etl/` currently runs four pipelines (`bike_networks`, `network_coverage`, `network_connectivity`, and `protected_totals`), each with their own outputs that get visualized on the frontend.

### Current Pipeline Flow

Entrypoint: `etl/src/main.py`

1. Run protected totals pipeline.
2. For each city (`Los Angeles`, `San Francisco`):
   - Run bike network pipeline (merges segments into one feature per project).
   - Run network coverage pipeline on the unmerged segments (builds and caches census tract data if missing, then computes coverage gaps for complete vs. incomplete projects).
   - Run network connectivity pipeline on the unmerged segments (scores how many short trips can be made on the network).

### Sources

| Dataset                                        | Source       | API/Method             | Used In                                    |
| ---------------------------------------------- | ------------ | ---------------------- | ------------------------------------------ |
| SF MTA Bike Network Linear Features            | SF Open Data | Socrata GeoJSON query  | `bike_networks`, `network_coverage`        |
| SF Slow Streets                                | SF Open Data | Socrata GeoJSON query  | `bike_networks`, `network_coverage`        |
| LA City Bikeways                               | LA ArcGIS    | ArcGIS Feature Service | `bike_networks`, `network_coverage`        |
| Manual in-progress projects (SF + LA)          | Baserow      | Baserow REST API       | `bike_networks`, `network_coverage`        |
| Manual protected bike lane totals by city/year | Baserow      | Baserow REST API       | `protected_totals`                         |
| 2020 CA census tracts + Census populations     | US Census    | TIGER ZIP + Census API | `network_coverage`, `network_connectivity` |
| LA lanes just outside the city boundary        | Hand-drawn   | Reference GeoJSON      | `network_connectivity`                     |

### Output Schemas

#### Bike Network (`protectedBikeways{City}.json`)

Each row is a project: segments sharing `street_name`, `completion_year`, and `status` are merged
into one feature (`etl/src/bike_networks/merge.py`). `lane_miles` is summed, geometries are
combined into a `MultiLineString`, and all other fields come from the group's first segment in the
ETL's deterministic sort order. `gap` rows are never merged.

| Column                                         | Description                                                                  |
| ---------------------------------------------- | ---------------------------------------------------------------------------- |
| `source_id`                                    | Source record identifier (first segment's, for merged rows)                  |
| `street_name`, `street_from`, `street_to`      | Segment street labeling                                                      |
| `project_name`, `project_url`, `project_notes` | Project metadata when available                                              |
| `bikeway_class`                                | Normalized bikeway class                                                     |
| `completion_year`, `completion_month`          | Completion date fields                                                       |
| `status`                                       | Normalized status (`complete`, `construction`, `planning`, `stalled`, `gap`) |
| `lane_miles`                                   | Length in miles, summed across merged segments                               |
| `geometry`                                     | Geometry (`MultiLineString` when segments are merged)                        |
| `city`, `source`                               | City and source labels                                                       |
| `source_updated_at`                            | Source update timestamp                                                      |

**Note:** `gap` status (network gap-closure projects) rows may have no `bikeway_class`
filled in — unlike other statuses, they're not filtered out for lacking one. `gap` rows
are excluded from `network_coverage`'s coverage-gap analysis and from
frontend pipeline/in-progress aggregates.

#### Protected Totals (`protectedBikewaysTotals.json`)

| Column                           | Description                                                                                            |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `city`                           | City represented by the totals row                                                                     |
| `completion_year`                | Year bucket                                                                                            |
| `lane_miles`                     | Protected miles for that year                                                                          |
| `lane_miles_per_100k_population` | Normalized mileage per 100k population **Note:** Each year is normalized by city's latest census value |
| `updated_at`                     | Baserow row update timestamp                                                                           |

#### Coverage Gaps (`coverageGaps*.json`)

| Column        | Description                                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `geometry`    | Census block piece geometry                                                                                                                      |
| `covered`     | `true` if within 0.25 miles of a network feature of any status, `false` otherwise                                                                |
| `status`      | Normalized status of the nearest-priority covering feature (`complete`, `construction`, `planning`, `stalled`); `null` when `covered` is `false` |
| `population`  | Prorated population within this piece                                                                                                            |
| `pop_density` | Population per square mile within this piece                                                                                                     |

#### Network Connectivity (`networkConnectivity{City}.json`)

Answers: what share of short trips between where people live can be made on the bike network?

1. Place trip points across the city in proportion to population (fixed seed, so results only change when the data does).
2. Every pair of points 0.5–5 miles apart is a possible trip.
3. A trip is connected if both ends are within 1/4 mile of the network and the network links them. Lanes connect where they touch, and riders can hop up to 1/4 mile from a dead end to another lane.

Each city gets one row per scenario:

- `built`: complete lanes only
- `future`: complete + construction + planning + stalled
- `future_with_gaps_closed`: `future` + `gap` projects

| Column                                                                             | Description                                                        |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `scenario`, `statuses`                                                             | Scenario name and the statuses it includes                         |
| `trip_connectivity`                                                                | Headline score: share of all trips that are connected              |
| `trip_count`, `trip_point_count`                                                   | Number of trips and trip points                                    |
| `trip_points_with_access_share`                                                    | Share of trip points within 1/4 mile of the network                |
| `trips_both_ends_access_share`                                                     | Share of trips with both ends within 1/4 mile of the network       |
| `network_miles`                                                                    | Miles of network in the scenario                                   |
| `island_count`                                                                     | Number of separate "islands" (groups of lanes within 1/4 mile)     |
| `largest_island_miles`, `largest_island_share`                                     | Size of the biggest island, in miles and as a share of the network |
| `min_trip_miles`, `max_trip_miles`, `access_distance_miles`, `snap_distance_miles` | Settings used for the run                                          |

#### Tract Connectivity (`networkConnectivityTracts{City}.json`)

One row per census tract. The frontend joins these onto the coverage gap pieces by `geoid` for the connectivity map layer.

| Column                                       | Description                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `geoid`                                      | Census tract ID                                                                            |
| `trip_point_count`                           | Trip points placed in the tract                                                            |
| `built`, `future`, `future_with_gaps_closed` | Share of the tract's trips that are connected in each scenario (`null` if it has no trips) |

**Note:** Some cities have lanes just outside the city boundary that riders use to get between parts of the city (LA: `etl/data/reference/outside_city_lanes.geojson`). These count toward trip connectivity only — never toward network miles, islands, or the map.

### Current ETL Structure

- `etl/src/main.py`: orchestration entrypoint
- `etl/src/clients.py`: API clients for ArcGIS, Socrata, and Baserow. All source requests (including census downloads) share one session with retries and timeouts.
- `etl/src/writers.py`: deterministic JSON and GeoJSON writers
- `etl/src/bike_networks/`: fetch + transform + merge + output for SF/LA network segments
- `etl/src/protected_totals/`: transform and export protected totals by year
- `etl/src/network_coverage/`: compute status-tagged coverage gaps
  - `fetch_census.py`: download, process, and cache city census tract data
- `etl/src/network_connectivity/`: compute trip connectivity and network islands

### Generated Files

ETL writes generated data to `etl/data/final/`:

- `protectedBikewaysLosAngeles.json`
- `protectedBikewaysSanFrancisco.json`
- `protectedBikewaysTotals.json`
- `coverageGapsLosAngeles.json`
- `coverageGapsSanFrancisco.json`
- `networkConnectivityLosAngeles.json`
- `networkConnectivitySanFrancisco.json`
- `networkConnectivityTractsLosAngeles.json`
- `networkConnectivityTractsSanFrancisco.json`

These files are added to the `frontend/src/data` folder on a monthly scheduled job, detailed by [.github/workflows/refresh_data.yml](.github/workflows/refresh_data.yml) and can be run manually [here](https://github.com/streetsforall/bike-lane-tracker/actions/workflows/refresh-data.yml).

**Notes**

- Files that end with `.json` are ommitted from `prettier` formatting and are written in a readable, consistent format so that the workflow can properly detect changes.
- Census files are cached to `etl/data/raw/` and regenerated automatically if missing:
- City boundary files are stored in `etl/data/references` and are never generated or edited in code.

### Setup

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

You can always run commands directly with `poetry run ...`.

### Environment Variables

Set these before running in your `.env` file:

- `SOCRATA_APP_TOKEN` (optional, token directions [in Socrata docs](https://dev.socrata.com/docs/app-tokens.html))
- `BASEROW_SFA_BIKE_LANE_TRACKER_TOKEN` (required for Baserow, token instructions [in Baserow docs](https://baserow.io/user-docs/personal-api-tokens))
- `BASEROW_SFA_BIKE_LANE_TRACKER_SF_TABLE_ID` (required, from [Baserow API](https://baserow.io/api-docs/database/434089))
- `BASEROW_SFA_BIKE_LANE_TRACKER_LA_TABLE_ID` (required, from [Baserow API](https://baserow.io/api-docs/database/434089))
- `BASEROW_SFA_BIKE_LANE_TRACKER_PROTECTED_TOTALS_TABLE_ID` (required)
- `CENSUS_API_KEY` (required, key instructions [here](https://api.census.gov/data/key_signup.html))

### Run

From `etl/`:

```bash
npm run start
```

From repo root:

```bash
npm run etl:start
```

### Automated Refresh Workflow

Scheduled workflow: `.github/workflows/refresh-data.yml`

- Runs monthly at `09:00 UTC` on day `1` and supports manual trigger.
- Runs ETL and syncs JSON outputs into `frontend/src/data/`.
- Builds frontend and opens a PR only when tracked generated files changed.

Manual trigger path: `Actions` -> `Refresh Data` -> `Run workflow`

### Data Notes

Bike segments are merged into projects by `street_name`, `status`, and `completion_year` in the ETL. The frontend renders the merged features as-is.

## Baserow - Manually Maintained Data

Data is stored on a manually maintained table on [Baserow.io](https://baserow.io) that flows into data pipeline to be visualized on the frontend. Maintained tables include in-progress bikeway project monitoring and a multi-city totals on protected bike lanes.

#### Getting Access

1. Make Baserow Account at [Baserow.io](https://baserow.io)
2. Send Slack message w/ account email to admin to request permissions
3. Await confirmation of permissions.

#### Editing Data

1. Navigate to the project's Baserow workspace.
2. Select table to edit.
3. Add, Edit, or Remove row.
   - **Note:** When inputing data into a `geometry` field, draw geometry on https://geojson.io and copy and paste the entire `geometry` object value. Example: `{ "coordinates": [[...][...]], "type": "LineString" }`.
4. Wait for next data pipeline run and verify changes on frontend.
