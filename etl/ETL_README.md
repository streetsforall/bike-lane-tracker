# Protected Bike Lane ETL

This document details the current state and process for the extraction, transformation, and loading of data into the `bike-lane-tracker` project.

## Extract (Sources & Schemas)

### Source 1: MTA Bike Network Linear Features

##### Description

This dataset contains the completed bike network segments of the San Francisco Municipal Transportation Agency (MTA). Includes descriptive fields and linear geographic features. Data can be found on the [Data SF Open Data Portal - MTA Bike Network Linear Features Page](https://data.sfgov.org/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data).

**Note:** All schema descriptions and data processing details listed in this section are taken from the Open Data Portal as of March 2026.

##### Additional Details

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

### Source 2: Slow Streets

##### Description

This dataset contains the Slow Street installation segments of the San Francisco Municipal Transportation Agency (MTA). Includes descriptive fields and linear geographic features. Data can be found on the [Data SF Open Data Portal - Slow Streets Page](https://data.sfgov.org/Transportation/Slow-Streets/hkz3-itiu/about_data).

**Note:** All schema descriptions and data processing details listed in this section are taken from the Open Data Portal as of March 2026.

##### Additional Details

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
