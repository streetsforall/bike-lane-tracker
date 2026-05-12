# Protected Bike Lane ETL

This document details source data and current ETL process for the data used in the Bike Lane Tracker project.

## Extraction

Data is pulled from the following sources:

#### Sources

| Table                                                                                                                           | Source         | Description                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| [MTA Bike Network Linear Features](https://data.sfgov.org/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data) | SF Data Portal | San Franscisco bikeway dataset used for completed bikeway segment coverage.                                                                           |
| [Slow Streets](https://data.sfgov.org/Transportation/Slow-Streets/hkz3-itiu/about_data)                                         | SF Data Portal | San Francisco Slow Streets segments used to capture implemented and planned slow street projects.                                                     |
| [City of Los Angeles Bikeways](https://geohub.lacity.org/datasets/ladot::city-of-los-angeles-bikeways-1/about)                  | LA GeoHub      | Los Angeles bikeway dataset used for completed bikeway segment coverage.                                                                              |
| [Custom Incomplete Project Table](https://baserow.io/database/434089/table/964704/1891281)                                      | Baserow.io     | Manually maintained table for yet-to-be-completed projects and project details. Manual edit process detailed at [BASEROW_EDITS.md](BASEROW_EDITS.md). |

For more information on these sources, check the [SOURCES.md](SOURCES.md) file.

#### Process

Source files are currently being downloaded manually. A shift to source API's is an upcoming milestone.

## Transform

The transformation process details taking data from the above sources and wrangling them into the same schema, detailed below. Non-protected bike lane segments (Class II, Class III) are also filtered out in the process.

The full transformation process is detailed and documented in the python workbook [bikeway_segments_all.ipynb](../sample_workbook/bikeway_segments_all.ipynb).

#### Schema

Below is a tabular description of the operations and resulting schema of this file. Let `b` represent `Bike Lane Network` as a source and `s` represent `Slow Streets` as a source.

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
| source_updated_at | Last time source row was updated                                                                     | DateTime  |

## Load

The current load process is simple. The output `.geojson` file from the data processing step is currently being added as a static file in the `bike-lane-tracker` repo.

## What Next

1. Continue to build out data process.
   - retreive source data from API's
   - move process from manually run workbook, to scheduled job
2. Refine data structure and integrity
   - create logic for `created_at` and `updated_at` columns
   - move group by `street_name`, `completion_year`, `status` logic to ETL steps
   - general data validation
3. Consider Bike Lane Network Gaps feature work in development
4. How will upcoming changes affect our "Load" process?
