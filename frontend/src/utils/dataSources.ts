import type { DataSourceEntry } from '../@types/dataSource';
import type { City } from './constants';

// The ETL pipeline (etl/src/main.py) does not yet write a processing
// timestamp anywhere, so this is updated by hand whenever the pipeline is
// re-run. TODO: replace with a real value written by the ETL pipeline.
const DATA_LAST_PROCESSED_DATE = '2026-09-01';

function getDataSources(city: City): DataSourceEntry[] {
  const bikeLaneSources =
    city === 'Los Angeles'
      ? ['LA GeoHub — LA City Bikeways (ArcGIS)', 'Baserow (manual entries)']
      : [
          'SFMTA Open Data — Bikeway Network (Socrata)',
          'SFMTA Open Data — Slow Streets (Socrata)',
          'Baserow (manual entries)',
        ];

  return [
    {
      id: 'protected-bike-lanes',
      title: 'Protected Bike Lanes',
      sources: bikeLaneSources,
      sourceUpdatedAt: 'Varies by segment',
      lastProcessedDate: DATA_LAST_PROCESSED_DATE,
      manuallyInput: 'Partial',
    },
    {
      id: 'high-injury-network',
      title: 'High Injury Network',
      sources: [`${city} Vision Zero High Injury Network`],
      sourceUpdatedAt: 'Not tracked',
      lastProcessedDate: DATA_LAST_PROCESSED_DATE,
      manuallyInput: 'Y',
    },
    {
      id: 'network-coverage',
      title: 'Network & Pipeline Coverage',
      sources: [
        'U.S. Census Bureau — 2020 Decennial Census',
        'Derived from Protected Bike Lanes data',
      ],
      sourceUpdatedAt: '2020 Census release',
      lastProcessedDate: DATA_LAST_PROCESSED_DATE,
      manuallyInput: 'N',
    },
    {
      id: 'protected-bikeways-totals',
      title: 'Protected Bikeways Totals',
      sources: ['Baserow (manual entry)'],
      sourceUpdatedAt: 'Set manually in Baserow',
      lastProcessedDate: DATA_LAST_PROCESSED_DATE,
      manuallyInput: 'Y',
    },
  ];
}

export { getDataSources };
