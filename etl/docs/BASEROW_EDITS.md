# Manual Data Flow for Incomplete Bikeways

This file describes the process for adding, updating, or deleting yet-to-be-completed protected bike lane project data. Data is stored on a manually maintained table that flows into data pipeline to be visualized on the frontend.

## Getting Access

1. Make Baserow Account at [Baserow.io](https://baserow.io)
2. Send Slack message w/ account email to admin to request permissions
3. Await confirmation of permissions.

### Table: BIKEWAYS*PROTECTED_INCOMPLETE*{CITY}

#### Editing Data

1. Navigate to the project's [Baserow workspace](https://baserow.io/database/434089).
2. Select table [BIKEWAYS_PROTECTED_INCOMPLETE](https://baserow.io/database/434089/table/964704/1891281).
3. Add, Edit, or Remove row.
   - **Note:** When inputing data into the `geometry` field, draw geometry on https://geojson.io and copy and paste the entire `geometry` object value. Example: `{ "coordinates": [[...][...]], "type": "LineString" }`.
4. Wait for next data pipeline run and verify changes on frontend.

#### MVP Limitations

- Column names and types are subject to change.
- Data processiong currently run manually so changes will not be live until I run pipeline and PR a new source file.
