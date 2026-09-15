import type { DataSource, DataSourceEntry } from '../../@types/dataSource';
import type { City } from '../../utils/constants';
import { formatDate } from '../../utils/formatting';

// The ETL pipeline (etl/src/main.py) does not yet write a processing
// timestamp anywhere, so this is updated by hand whenever the pipeline is
// re-run. TODO: replace with a real value written by the ETL pipeline.
const DATA_LAST_PROCESSED_DATE = '2026-09-01';

const COMPLETED_BIKE_LANE_SOURCES_LA: DataSource[] = [
  {
    label: 'LA GeoHub — LA City Bikeways',
    url: 'https://geohub.lacity.org/datasets/ladot::city-of-los-angeles-bikeways-1/about',
    updatedAt: '#TODO: PULL FROM SOURCE',
  },
];
const COMPLETED_BIKE_LANE_SOURCES_SF: DataSource[] = [
  {
    label: 'SFMTA Open Data — Bikeway Network',
    url: 'https://data.sf.gov/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data',
    updatedAt: '#TODO: PULL FROM SOURCE',
  },
  {
    label: 'SFMTA Open Data — Slow Streets',
    url: 'https://data.sf.gov/Transportation/Slow-Streets/hkz3-itiu/about_data',
    updatedAt: '#TODO: PULL FROM SOURCE',
  },
];

const PIPELINE_BIKE_LANE_SOURCES: DataSource[] = [
  {
    label: 'Pipeline Projects Tracked Manually',
    updatedAt: '#TODO: PULL FROM SOURCE',
  },
];

const HIGH_INJURY_NETWORK_SOURCES_LA: DataSource[] = [
  {
    label: 'Los Angeles Vision Zero High Injury Network',
    url: 'https://geohub.lacity.org/datasets/ladot::high-injury-network-2024/about?layer=10',
    updatedAt: 'Jan 7, 2026',
  },
];
const HIGH_INJURY_NETWORK_SOURCES_SF: DataSource[] = [
  {
    label: 'San Francisco Vision Zero High Injury Network',
    url: 'https://data.sf.gov/Health-and-Social-Services/Map-of-2024-High-Injury-Network/je98-scwe',
    updatedAt: 'Apr 13, 2026',
  },
];

function getDataSources(city: City): DataSourceEntry[] {
  const completedBikeLaneSources =
    city === 'Los Angeles'
      ? COMPLETED_BIKE_LANE_SOURCES_LA
      : COMPLETED_BIKE_LANE_SOURCES_SF;
  const highInjuryNetworkSources =
    city === 'Los Angeles'
      ? HIGH_INJURY_NETWORK_SOURCES_LA
      : HIGH_INJURY_NETWORK_SOURCES_SF;

  return [
    {
      id: 'protected-bike-lanes-completed',
      title: 'Protected Bike Lanes - Completed',
      sources: completedBikeLaneSources,
    },
    {
      id: 'protected-bike-lanes-pipeline',
      title: 'Protected Bike Lanes - Pipeline',
      sources: PIPELINE_BIKE_LANE_SOURCES,
      notes:
        'Projects are manually tracked by Streets For All Development Team.',
    },
    {
      id: 'high-injury-network',
      title: 'High Injury Network',
      sources: highInjuryNetworkSources,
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
      notes:
        'Each census block is split into pieces based on proximity (within a quarter mile) to protected bike lanes, and tagged by the status (complete, construction, planning, or stalled) of the nearest lane.',
    },
    {
      id: 'multi-city-protected-bikeways-totals',
      title: 'Multi-City Protected Bikeways Totals',
      sources: [
        {
          label: 'Manually Tracked Count of City Annual Bikeways',
          updatedAt: '#TODO: PULL FROM SOURCE',
        },
      ],
      notes: 'Totals are manually tracked by Streets For All Development Team',
    },
  ];
}

function DataSourcesSection({ selectedCity }: { selectedCity: City }) {
  const dataSources = getDataSources(selectedCity);

  return (
    <section className="border-t border-gray-light pt-8">
      <h2 className="font-bold text-2xl">Data Sources</h2>
      <p className="text-gray">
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

export default DataSourcesSection;
