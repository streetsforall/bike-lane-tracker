import type { DataSource, DataSourceEntry } from '../@types/dataSource';
import type { City } from '../utils/constants';
import { CITY_CONTENT } from '../utils/cityContent';
import { formatDate } from '../utils/formatting';

// The ETL pipeline (etl/src/main.py) does not yet write a processing
// timestamp anywhere, so this is updated by hand whenever the pipeline is
// re-run. TODO: replace with a real value written by the ETL pipeline.
const DATA_LAST_PROCESSED_DATE = '2026-09-01';

const PIPELINE_BIKE_LANE_SOURCES: DataSource[] = [
  {
    label: 'Pipeline Projects - Tracked Manually',
    updatedAt: '#TODO: PULL FROM SOURCE',
  },
];

function getDataSources(city: City): DataSourceEntry[] {
  const { completedBikeLanes, highInjuryNetwork } =
    CITY_CONTENT[city].dataSources;

  return [
    {
      id: 'protected-bike-lanes-completed',
      title: 'Protected Bike Lanes - Completed',
      sources: completedBikeLanes,
    },
    {
      id: 'protected-bike-lanes-pipeline',
      title: 'Protected Bike Lanes - Pipeline',
      sources: PIPELINE_BIKE_LANE_SOURCES,
    },
    {
      id: 'high-injury-network',
      title: 'High Injury Network',
      sources: highInjuryNetwork,
      notes: '#TODO: Description of what a High Injury Network Is.',
    },
    {
      id: 'network-coverage',
      title: 'Network & Pipeline Coverage',
      sources: [
        {
          label: 'U.S. Census Bureau — 2020 Decennial Census',
          url: 'https://www.census.gov/programs-surveys/decennial-census/decade/2020/2020-census-main.html',
          updatedAt: '2020 Census release',
        },
      ],
    },
  ];
}

function DataSources({ selectedCity }: { selectedCity: City }) {
  const dataSources = getDataSources(selectedCity);

  return (
    <section className="border-t border-gray-light pt-8 mb-2">
      <h2 className="font-bold text-2xl">Data Sources</h2>
      <p className="text-gray mb-4">
        Last processed: {formatDate(DATA_LAST_PROCESSED_DATE)}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dataSources.map((dataSource) => (
          <div
            key={dataSource.id}
            className="flex flex-col gap-3 rounded-lg border border-gray-light p-4"
          >
            <span className="font-bold text-lg">{dataSource.title}</span>

            <div className="flex flex-col gap-3">
              {dataSource.sources.map((source) => (
                <dl key={source.label} className="flex flex-col gap-1">
                  <div>
                    <dt className="inline font-medium">Source: </dt>
                    <dd className="inline text-gray">
                      {source.url ? (
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline hover:text-gray-dark"
                        >
                          {source.label}
                        </a>
                      ) : (
                        source.label
                      )}
                    </dd>
                  </div>

                  <div>
                    <dt className="inline font-medium">Updated At: </dt>
                    <dd className="inline text-gray">{source.updatedAt}</dd>
                  </div>
                </dl>
              ))}

              {dataSource.notes && (
                <dl>
                  <div>
                    <dt className="inline font-medium">Notes: </dt>
                    <dd className="inline text-gray">{dataSource.notes}</dd>
                  </div>
                </dl>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default DataSources;
