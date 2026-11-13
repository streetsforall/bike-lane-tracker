from datetime import UTC, datetime

from src.bike_networks.constants import (
    BASEROW_LA_TABLE_ID,
    BASEROW_SF_TABLE_ID,
    LA_BIKEWAYS_LAYER_URL,
    SF_BIKEWAYS_VIEW_ID,
    SF_OPEN_DATA_URL,
    SF_SLOW_STREETS_VIEW_ID,
    Source,
)
from src.clients import (
    fetch_arcgis_layer_updated_at,
    fetch_baserow,
    fetch_socrata_dataset_updated_at,
)
from src.config import BASEROW_ROWS_URL, City
from src.writers import write_dict_to_json

# When each source was last updated, keyed by City value, then Source value.
SourceUpdatedAts = dict[str, dict[str, datetime | None]]


def _to_utc_iso(timestamp: datetime) -> str:
    """Format a timestamp as UTC ISO 8601 with a "Z" suffix, e.g. "2026-10-24T17:42:44Z"."""
    return timestamp.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def fetch_baserow_table_updated_at(table_id: str | None) -> datetime | None:
    """Return the updated_at of a Baserow table's most recently edited row, or None if the
    table is empty. Only that one row is requested."""
    rows = fetch_baserow(
        url=f"{BASEROW_ROWS_URL}/{table_id}/",
        query_params={"user_field_names": "true", "order_by": "-updated_at", "size": "1"},
    )
    if not rows or not rows[0].get("updated_at"):
        return None
    return datetime.fromisoformat(rows[0]["updated_at"])


def fetch_source_updated_ats() -> SourceUpdatedAts:
    """Fetch when each city's bike network sources were last updated: open data sources from
    their dataset metadata, Baserow tables from their most recently edited row."""
    return {
        City.LOS_ANGELES.value: {
            Source.BIKE_NETWORK.value: fetch_arcgis_layer_updated_at(LA_BIKEWAYS_LAYER_URL),
            Source.BASEROW.value: fetch_baserow_table_updated_at(BASEROW_LA_TABLE_ID),
        },
        City.SAN_FRANCISCO.value: {
            Source.BIKE_NETWORK.value: fetch_socrata_dataset_updated_at(
                SF_OPEN_DATA_URL, SF_BIKEWAYS_VIEW_ID
            ),
            Source.SLOW_STREETS.value: fetch_socrata_dataset_updated_at(
                SF_OPEN_DATA_URL, SF_SLOW_STREETS_VIEW_ID
            ),
            Source.BASEROW.value: fetch_baserow_table_updated_at(BASEROW_SF_TABLE_ID),
        },
    }


def write_pipeline_metadata(source_updated_ats: SourceUpdatedAts) -> None:
    """Write when this run finished and when each city's sources last changed to
    pipelineMetadata.json, for the frontend's Data Sources section. Sources with no known
    update time are left out."""
    write_dict_to_json(
        {
            "processed_at": _to_utc_iso(datetime.now(UTC)),
            "source_updated_at": {
                city: {
                    source: _to_utc_iso(updated_at)
                    for source, updated_at in city_updated_ats.items()
                    if updated_at is not None
                }
                for city, city_updated_ats in source_updated_ats.items()
            },
        },
        "pipelineMetadata.json",
    )
