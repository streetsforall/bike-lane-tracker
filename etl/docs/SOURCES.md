# Data Sources

This file details the data sources used for extraction for this project. Sources currently span multiple city

## Source 1: San Francsco - MTA Bike Network Linear Features

#### Description

This dataset contains the completed bike network segments of the San Francisco Municipal Transportation Agency (MTA). Data includes descriptive fields and linear geographic features. Data can be found on the [Data SF Open Data Portal - MTA Bike Network Linear Features Page](https://data.sfgov.org/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data).

**Note:** All schema descriptions were taken from the Open Data Portal as of March 2026.

#### Additional Details

- **Row Count:** ~5.5K
- **Row Unit:** Intersection or street segment
- **Geographic Unit:** Latitude/Longitude
- **Publishing Frequency:** "Weekly"
- **Data change frequency:** "Quarterly"

#### Schema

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

## Source 2: San Francisco - Slow Streets

#### Description

This dataset contains the Slow Street installation segments of the San Francisco Municipal Transportation Agency (MTA). Includes descriptive fields and linear geographic features. Data can be found on the [Data SF Open Data Portal - Slow Streets Page](https://data.sfgov.org/Transportation/Slow-Streets/hkz3-itiu/about_data).

**Note:** All schema descriptions were taken from the Open Data Portal as of March 2026.

#### Additional Details

- **Row Count:** ~250
- **Row Unit:** Intersection or street segment
- **Geographic Unit:** Latitude/Longitude
- **Publishing Frequency:** "Weekly"
- **Data change frequency:** "As needed"

**Note:** As of March 2026, data last updated at 1/18/2024 and metadata last updated 5/23/2025.

#### Schema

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

## Source 3: Los Angeles - City of Los Angeles Bikeways GeoHub

#### Description

This dataset contains the completed bike network segments of the Los Angeles Department of Transportation (DoT). Data includes descriptive fields and linear geographic features. Data can be found on the [City of Los Angeles Bikeways GeoHub](https://geohub.lacity.org/datasets/ladot::city-of-los-angeles-bikeways-1/explore?location=34.024420%2C-118.290016%2C15).

**Note:** All schema descriptions and data processing details listed in this section are taken from the Open Data Portal as of April 2026.

#### Additional Details

- **Row Count:** ~7.5K
- **Row Unit:** Intersection or street segment
- **Geographic Unit:** Latitude/Longitude

**Note:** As of April 2026, data and metadata last updated at 2/19/2026.

#### Schema

| Field                    | Data Type                       |
| ------------------------ | ------------------------------- |
| assetid                  | Double-precision decimal number |
| sect_id                  | Character string                |
| flag                     | Long integer                    |
| inputdate                | Date                            |
| update_date              | Date                            |
| install_da               | Date                            |
| fy                       | Character string                |
| year\_                   | Double-precision decimal number |
| st_name                  | Character string                |
| st_from                  | Character string                |
| st_to                    | Character string                |
| comments                 | Character string                |
| limits                   | Character string                |
| class                    | Long integer                    |
| project_name             | Character string                |
| bikeway                  | Character string                |
| project_type             | Character string                |
| retiretype               | Character string                |
| retire                   | Character string                |
| upgraded_from            | Character string                |
| st_type                  | Character string                |
| street_des               | Character string                |
| st_width                 | Double-precision decimal number |
| cl_miles                 | Double-precision decimal number |
| lane_miles               | Double-precision decimal number |
| cd                       | Character string                |
| network                  | Character string                |
| region                   | Character string                |
| one_dir_bw               | Character string                |
| checked                  | Long integer                    |
| tag                      | Short integer                   |
| other                    | Character string                |
| mp2035_network           | Character string                |
| interu_flag              | Short integer                   |
| classiv_protection       | Short integer                   |
| classiv_protection_notes | Character string                |
| classiv_protection_type  | Character string                |
| compare                  | Long integer                    |
| bikeway_id               | Long integer                    |
| shape\_\_length          | Double-precision decimal number |

## Source 4: All Cities - Baserow Incomplete Protected Bikeways Table

#### Description

This dataset is a manually maintained set of yet-to-be-completed protected bikeway projects in Los Anges AND San Francisco. The data can be found on the project's [Baserow database](https://baserow.io/database/434089/table/964704/1891281).This was created because yet-to-be-completed project data is not clearly maintained by city sources.

#### Additional Details

- **Row Count:** <50
- **Row Unit:** Intersection or street segment
- **Geographic Unit:** Latitude/Longitude
- **Data Upated:** Manually, as Needed

#### Schema

| id | | Number |
| street_name | Primary street name for the segment | String |
| street_from | Starting cross street | String |
| street_to | Ending cross street | String |
| project_name | Name of project associated with street segment | String |
| project_url | url of project associated with street segment | String |
| bikeway_class | Bikeway classification value for the project | String |
| status | Project status mapped from the Baserow select field | String |
| two_way | flag for two-way bike lanes | Boolean |
| geometry | string value of geometry object that will be translated to a proper geometry object through ETL | String |
| city | City data represents | String |
| created_at | When row was created | Timestamp |
| updated_at | Last time row was updated | Timestamp |
