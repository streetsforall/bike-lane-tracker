import geopandas as gpd
import pandas as pd

from src.config import City
from src.transformers.baserow_manual_projects_shared import (
    transform_baserow_manual_projects_by_city,
)


def transform_baserow_manual_projects_la(
    rows_data_la: list[dict],
) -> tuple[gpd.GeoDataFrame, pd.DataFrame]:
    return transform_baserow_manual_projects_by_city(rows_data_la, City.LOS_ANGELES.value)
