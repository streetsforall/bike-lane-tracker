# Manual Data Flow for Incomplete Bikeways

## Summary

- Data is stored in this [Baserow database](https://baserow.io/database/434089/table/964704/1891281).
- Incomplete Projects are to be manually input in the process described below.

### How to input data

1. Make Baserow Account
2. Get Permissions from me
3. Fill in row values
4. Draw geometry on https://geojson.io and copy and paste from the entire `geometry` object value
   - Example: `{ "coordinates": [[...][...]], "type": "LineString" }`
5. Wait for isaac to run data pipeline (will become automated process)

### Questions

- Do we want a separate table for LA and SF or can we manage a single table?

### MVP Limitations

- Column names and fields are subject to change.
- Data processiong currently run manually so this will not be a live demo while I am AFK.
- I have not updated the `completed_protected_sf.ipynb` file in this branch yet b/c there are some cleanups I want to do before
