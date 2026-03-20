# Protected Bike Lane ETL

This document details the current state and process for the extraction, transformation, and loading of data into the `bike-lane-tracker` project.

## Extract (Sources & Schemas)

### Source 1: MTA Bike Network Linear Features

##### Description

This dataset contains the completed bike network segments of the San Francisco Municipal Transportation Agency (MTA). Includes descriptive fields and linear geographic features. Data can be found on the [Data SF Open Data Portal - MTA Bike Network Linear Features Page](https://data.sfgov.org/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data).

**Note:** All schema descriptions and data processing details listed in this section are taken from the Open Data Portal as of March 2026.

##### Additional Details

- **Row Count:** 5,447
- **Row Unit:** Intersection or street segment
- **Geographic Unit:** Latitude/Longitude
- **Publishing Frequency:** "Weekly"
- **Data change frequency:** "Quarterly"

**Note:** As of March 2026, data and metadata last updated at 2/14/2026.

##### Schema

| Column Name    | Description                                                                                                                            | Data Type          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| objectid       |                                                                                                                                        | Text               |
| notes          | Additional notes                                                                                                                       | Text               |
| dir            | Direction that the facility travels in                                                                                                 | Text               |
| double         | 0 = one side of the street; 1 = other side of the street (note: this attribute can be removed after DIR attribute values are complete) | Number             |
| fy             | Fiscal year feature was installed                                                                                                      | Number             |
| qtr            | Fiscal quarter feature was installed                                                                                                   | Number             |
| street\_       | Street name and type in proper case                                                                                                    | Text               |
| length         | Length of feature in miles                                                                                                             | Number             |
| number\_       | Historical bike route number                                                                                                           | Text               |
| cnn            | San Francisco's street centerline network unique ID                                                                                    | Text               |
| install_yr     | Year feature was installed for the first time                                                                                          | Text               |
| install_mo     | Month feature was installed for the first time                                                                                         | Number             |
| update_yr      | Year feature was last upgraded                                                                                                         | Number             |
| update_mo      | Month feature was last upgraded                                                                                                        | Number             |
| globalid       | System generated unique identifier                                                                                                     | Text               |
| symbology      | Used to symbolize different facility types (SEPARATED BIKEWAY, BIKE LANE, BIKE ROUTE, NEIGHBORWAY, BIKE PATH)                          | Text               |
| sharrow        | 1 = at least one sharrow present; if > 1, the number represents the number of sharrows printed                                         | Number             |
| buffered       | YES = facility has painted buffer                                                                                                      | Text               |
| streetname     | Street name in upper case                                                                                                              | Text               |
| raised         | YES = facility features raised bikeway                                                                                                 | Text               |
| contraflow     | YES = facility travels in opposite direction of vehicular flow                                                                         | Text               |
| greenwave      | YES = segment part of greenwave                                                                                                        | Text               |
| biap           | YES = facility features back in angled parking                                                                                         | Text               |
| sm_sweeper     | YES =small street sweeper needed                                                                                                       | Text               |
| shape          |                                                                                                                                        | Line               |
| recommendation |                                                                                                                                        | Text               |
| data_as_of     | Timestamp when the data was last processed                                                                                             | Floating Timestamp |
| data_loaded_at | Timestamp when the data was loaded into the Open Data Portal                                                                           | Floating Timestamp |
| from_st        | One end of the block                                                                                                                   | Text               |
| to_st          | One end of the block                                                                                                                   | Text               |
| facility_t     | Identifies the bikeway facility based on national bikeway functional classification (CLASS I, CLASS II, CLASS III, CLASS IV)           | Text               |
| direct         | Number of directions on that block (1W or 2W)                                                                                          | Text               |
| surface_tr     | Additional surface treatments                                                                                                          | Text               |
| barrier        | Identifies the barrier type for separated bikeways (CONCRETE, PARKING, SAFE HIT POSTS)                                                 | Text               |
| geometry       | Coordinates of street segment                                                                                                          | LineString         |

### Source 2: Slow Streets

##### Description

This dataset contains the Slow Street installation segments of the San Francisco Municipal Transportation Agency (MTA). Includes descriptive fields and linear geographic features. Data can be found on the [Data SF Open Data Portal - Slow Streets Page](https://data.sfgov.org/Transportation/Slow-Streets/hkz3-itiu/about_data).

**Note:** All schema descriptions and data processing details listed in this section are taken from the Open Data Portal as of March 2026.

##### Additional Details

- **Row Count:** 240
- **Row Unit:** Intersection or street segment
- **Geographic Unit:** Latitude/Longitude
- **Publishing Frequency:** "Weekly"
- **Data change frequency:** "As needed"

**Note:** As of March 2026, data last updated at 1/18/2024 and metadata last updated 5/23/2025.

##### Schema

| Column Name         | Description                                                                                                                                                                                                          | Data Type          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| objectid            |                                                                                                                                                                                                                      | Number             |
| shape               |                                                                                                                                                                                                                      | Line               |
| classcode           | facility code                                                                                                                                                                                                        | Number             |
| cnn                 | centerline network number (unique identifier)                                                                                                                                                                        | Number             |
| f_node_cnn          | cnn of the from street node                                                                                                                                                                                          | Number             |
| f_st                | from street                                                                                                                                                                                                          | Text               |
| nhood               | neighborhood the Slow Street segment is in                                                                                                                                                                           | Text               |
| oneway              | indicates whether the roadway is one-way or two-way                                                                                                                                                                  | Text               |
| st_type             | type of street                                                                                                                                                                                                       | Text               |
| streetname          | name of street                                                                                                                                                                                                       | Text               |
| t_st                | to street                                                                                                                                                                                                            | Text               |
| zip_code            | zip code of the segment                                                                                                                                                                                              | Text               |
| slw_st              | 1 indicates the segment is on the slow street network. If a segment is 0, it means it was planned but removed from the program. Please query the data for slw_st = 1 to see all planned and implemented Slow Streets | Number             |
| length              | length of section (in miles)                                                                                                                                                                                         | Number             |
| extents             | extent of the slow street corridor                                                                                                                                                                                   | Text               |
| status              | planned or implemented                                                                                                                                                                                               | Text               |
| phase               | phase of the Slow Streets program the segment was planned and implemented for the network                                                                                                                            | Number             |
| install_date        | date implemented                                                                                                                                                                                                     | Floating Timestamp |
| agency              | implementing agency                                                                                                                                                                                                  | Text               |
| type                | type of traffic restriction                                                                                                                                                                                          | Text               |
| supervisor_district |                                                                                                                                                                                                                      | Text               |
| data_as_of          | Timestamp when the data was last processed                                                                                                                                                                           | Floating Timestamp |
| data_loaded_at      | timestamp when the slow street record was most recently updated here in the Open Data Portal                                                                                                                         | Floating Timestamp |
| geometry            | Coordinates of street segment                                                                                                                                                                                        | LineString         |

## Transform

### Process 1: Combine Sources & Calculate Critical Fields (SFA SF Provided File)

##### Description

This step describes the transformations that created the `SF_Bikeway_Classification_Completions.geojson` file that we were provided with from SFA SF. This file is a product of two (2) major transformations:

1. Aggregate data from three (3) sources
   - [MTA Bike Network Linear Features](https://data.sfgov.org/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data)
   - [Slow Streets](https://data.sfgov.org/Transportation/Slow-Streets/hkz3-itiu/about_data)
   - Manual addition of legacy bike trails/paths not managed by SFMTA
2. Calculate new fields of interest (i.e. `completion_year`, `aaa_t`)

##### Output Details

- **Row Count:** 5,680
- **Row Unit:** Intersection or street segment
- **Geographic Unit:** Latitude/Longitude
- **Data Last Compiled:** Bike Lane Network: 06/17/2025, Slow Streets: 01/18/2024

##### Outstanding Questions

- What data was changed manually?
- What is the full checklist of operations

##### Schema

| Column Name         | Description                                                                                                                                    | Data Type            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| id                  | from Data Portal `.geojson` export                                                                                                             | Number               |
| :id                 | from Data Portal `.geojson` export                                                                                                             | String               |
| :version            | from Data Portal `.geojson` export                                                                                                             | String               |
| :created_at         | from Data Portal `.geojson` export                                                                                                             | DateTime (as String) |
| :updated_at         | from Data Portal `.geojson` export                                                                                                             | DateTime (as String) |
| objectid            | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features) or [Slow Streets](#Source-2:-Slow-Streets)                                    | Number (as String)   |
| cnn                 | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features) or [Slow Streets](#Source-2:-Slow-Streets)                                    | Number (as String)   |
| streetname          | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features) or [Slow Streets](#Source-2:-Slow-Streets)                                    | String               |
| from_st             | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| to_st               | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| facility_t          | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| direct              | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features) or [Slow Streets](#Source-2:-Slow-Streets)                                    | String               |
| surface_tr          | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| barrier             | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| notes               | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| dir                 | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| double              | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | Number (as String)   |
| fy                  | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | Number (as String)   |
| qtr                 | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | Number (as String)   |
| street\_            | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| length              | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features) or [Slow Streets](#Source-2:-Slow-Streets)                                    | Number (as String)   |
| number\_            | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | Number (as String)   |
| install_yr          | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | Number (as String)   |
| install_mo          | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | Number (as String)   |
| update_yr           | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | Number (as String)   |
| update_mo           | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | Number (as String)   |
| globalid            | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| symbology           | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| sharrow             | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | Number (as String)   |
| buffered            | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| raised              | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| contraflow          | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| greenwave           | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| biap                | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| sm_sweeper          | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| recommendation      | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features)                                                                               | String               |
| data_as_of          | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features) or [Slow Streets](#Source-2:-Slow-Streets)                                    | DateTime (as String) |
| data_loaded_at      | [from Bike Network](#Source-1:-MTA-Bike-Network-Linear-Features) or [Slow Streets](#Source-2:-Slow-Streets)                                    | DateTime (as String) |
| F_id                | from Data Portal `.geojson` export for [Slow Streets](#Source-2:-Slow-Streets)                                                                 | String               |
| F_version           | from Data Portal `.geojson` export for [Slow Streets](#Source-2:-Slow-Streets)                                                                 | String               |
| F_created_at        | from Data Portal `.geojson` export for [Slow Streets](#Source-2:-Slow-Streets)                                                                 | DateTime (as String) |
| F_updated_at        | from Data Portal `.geojson` export for [Slow Streets](#Source-2:-Slow-Streets)                                                                 | DateTime (as String) |
| classcode           | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | Number (as String)   |
| f_node_cnn          | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | Number (as String)   |
| f_st                | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| nhood               | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| oneway              | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| st_type             | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| t_st                | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| zip_code            | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| slw_st              | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | Number (as String)   |
| extents             | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| status              | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| phase               | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | Number (as String)   |
| install_date        | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | DateTime (as String) |
| agency              | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| type                | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| supervisor_district | [from Slow Streets](#Source-2:-Slow-Streets)                                                                                                   | String               |
| Shape\_\_Length     | manually calculated field from Slow Street geometry data                                                                                       | Number               |
| layer               | file name of source data                                                                                                                       | String               |
| path                | file path of source data                                                                                                                       | String               |
| aaa_t               | Bike Network records: `facility_t`. Slow Street records: `safe st` if `slw_st == 1` for Slow Street records                                    | Number (as String)   |
| completion_year     | Bike Network Rows: `install_yr` unless `upgrade_year` was more recent for `facility_t == "Class IV"`. Slow Street rows: Year of `install_date` | Number               |
| geometry            | Coordinates of geo segment                                                                                                                     | LineString           |

### Process 2: Clean, Filter, & Map (Python Workbook v0.0)

##### Description

This step describes the transformations detailed in the `completed_projects_geo_filtered.ipynb` workbook, which outputs a `completedProjectsGeoFiltered.geojson` file. This file is used as a static file in the `bike-lane-tracker` repo for an MVP implementation of the Completed Bike Lanes Per Year bar chart.

This file takes the previous step's output and performs the following:

- Filters data on two (2) fields
  1. `completion_year` > 2021
  2. `aaa_t` in ["Class I", "Class IV", "safe st"]
- Coalesces similar values into a single value (i.e. `from_st`, `f_st` -> `from_street`)
- Update Column Names and Types for relevance
- Selects columns relevant to `bike-lane-tracker` use cases

##### Output Details

- **Row Count:** 251
- **Row Unit:** Intersection or street segment
- **Geographic Unit:** Latitude/Longitude
- **Data Last Compiled:** Same as `SF_Bikeway_Classification_Completions.geojson`, above

##### Schema

| Column Name     | Description                                                                              | Transformation                                                                | Data Type |
| --------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------- |
| id              | Unique segment identifier for the record                                                 |                                                                               | Number    |
| cnn             | City street network node/segment reference code                                          |                                                                               | String    |
| objectid        | Source dataset object identifier                                                         |                                                                               | String    |
| streetname      | Primary street name for the segment                                                      |                                                                               | String    |
| from_street     | Starting cross street                                                                    | `coalesce(from_st, f_st)`                                                     | String    |
| to_street       | Ending cross street                                                                      | `coalesce(to_st, t_st)`                                                       | String    |
| aaa_t           | Bikeway classification (e.g. Class I, Class IV, Safe St)                                 |                                                                               | String    |
| install_year    | Year the segment was installed (when available)                                          | `coalesce(install_yr, year(install_date))`                                    | Number    |
| install_month   | Month the segment was installed (when available)                                         | `coalesce(install_mo, month(install_date))`                                   | Number    |
| update_year     | Year the segment was updated (when available)                                            | rename `update_yr`                                                            | Number    |
| update_month    | Month the segment was updated (when available)                                           | rename `update_mo`                                                            | Number    |
| completion_year | Final/computed completion year of project                                                | `coalesce(completion_year, max(update_year, install_year)`                    | Number    |
| status          | Project status mapped to app status values (see `bike-lane-tracker/src/@types/projects`) | Bike Lane Network rows -> 'complete'. Slow St rows -> 'complete' or 'planned' | String    |
| length_miles    | Segment length in miles                                                                  | `round_dec(length, 5)`                                                        | Number    |
| geometry        | Spatial geometry for the segment                                                         |                                                                               | geometry  |
| source          | Source system/category (for example Bike Network or Slow Streets)                        | `layer` to `'Bike Network'` or `'Slow Street'`                                | String    |

##### TODO

- solidify `created_at`, `updated_at` definitions and add to output schema

## Load

The current load process is simple. The output `.geojson` file from the Transform is currently being statically loaded into the `bike-lane-tracker` project.

## What Next

1. Establish a single project with repeatable processes for extracting and transforming the data from our sources.
   - Address and document general data quality issues.
   - Direct API calls are supported for [Bike Network](https://data.sfgov.org/resource/ygmz-vaxd.json) and [Slow Street](https://data.sfgov.org/resource/hkz3-itiu.geojson) sources.
2. Determine where to find the additional data to complete the feautres listed on the Figma (i.e. in progress or planned bike lane projects).
3. Determine storage and loading requirements (e.g. DB? API?).
4. How does [Los Angeles data](https://geohub.lacity.org/datasets/ladot::city-of-los-angeles-bikeways-1/explore?location=34.024420%2C-118.290016%2C15) factor into this?
