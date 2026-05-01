# Protected Bike Lane ETL (San Francisco)

This document details the San Francisco source data and the current ETL process for the data used in the `bike-lane-tracker` project.

## Source Schemas

### Source 1: MTA Bike Network Linear Features

##### Description

This dataset contains the completed bike network segments of the San Francisco Municipal Transportation Agency (MTA). Data includes descriptive fields and linear geographic features. Data can be found on the [Data SF Open Data Portal - MTA Bike Network Linear Features Page](https://data.sfgov.org/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data).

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

The current transformation process is described in the python workbook `completed_protected_sf.ipynb`. This describes the transformations to the source file that will conform to the schema that will be used throughout the app.

##### Schema

Below is a tabular description of the operations and resulting schema of this file. Let `b` represent `Bike Lane Network` as a source and `s` represent `Slow Streets` as a source.

| Column Name       | Description                                                                                          | Transformation                                                                                                                                                | Data Type |
| ----------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| source_id         | Unique segment identifier for the record from source file. Pair with `source` for unique identifiyer | rename `objectid` field                                                                                                                                       | String    |
| street_name       | Primary street name for the segment                                                                  | Rename `streetname` field                                                                                                                                     | String    |
| street_from       | Starting cross street                                                                                | `coalesce(b.from_st, s.f_st)`                                                                                                                                 | String    |
| street_to         | Ending cross street                                                                                  | `coalesce(b.to_st, s.t_st)`                                                                                                                                   | String    |
| project_name      | Name of project associated with street segment                                                       | NULL                                                                                                                                                          | String    |
| bikeway_class     | Bikeway classification as numeral or Slow Street (I, IV, SLOW STREET)                                | translate `coalesce(b.facility_t, ('SLOW STREET' if s) )` to numeral (`CLASS IV' -> 'IV'`)                                                                    | String    |
| completion_year   | Final/computed completion year of project                                                            | `max(coalesce(b.install_yr, year(s.install_date), coalesce(b.update_yr, NULL)))`                                                                              | Number    |
| completion_month  | Month the segment was completed (when available)                                                     | `coalesce(b.update_mo, NULL) if coalesce(b.install_yr, year(s.install_date) > coalesce(b.update_yr, NULL) else coalesce(b.install_mo, month(s.install_date))` | Number    |
| status            | Project status mapped to app status values (see `bike-lane-tracker/src/@types/projects`)             | `b` ->`'complete'`. `s` -> `'complete'` or `'planned'`                                                                                                        | String    |
| lane_miles        | Segment length in lane miles (counts both directions of project when applicable)                     | `round_dec(length, 5)`                                                                                                                                        | Number    |
| geometry          | Spatial geometry for the segment                                                                     |                                                                                                                                                               | geometry  |
| city              | City data represents                                                                                 | `'San Francisco'`                                                                                                                                             | String    |
| source            | Source system/category                                                                               | b -> `'Bike Network'` s -> `'Slow Street'`                                                                                                                    | String    |
| source_updated_at | Last time source file was updated                                                                    | rename `data_loaded_at`                                                                                                                                       | DateTime  |

## Load

The current load process is simple. The output `.geojson` file from the Transform is currently being statically loaded into the `bike-lane-tracker` project.

## What Next

1. Continue to build out data process.
   - Data quality verification.
   - Direct API calls are supported for [Bike Network](https://data.sfgov.org/resource/ygmz-vaxd.json) and [Slow Street](https://data.sfgov.org/resource/hkz3-itiu.geojson) sources.
2. Determine where to find the additional data to complete the feautres listed on the Figma (i.e. in progress or planned bike lane projects).
3. Determine storage and loading requirements (e.g. Static files? DB? API?).
