import ContentSection from './shared/ContentSection';
import pipelineMetadataData from '../data/pipelineMetadata.json';
import type {
  DataSource,
  DataSourceEntry,
  PipelineMetadata,
  SourceName,
} from '../@types/dataSource';
import type { City } from '../utils/constants';
import { formatDate } from '../utils/formatting';

// Written by the ETL pipeline (etl/src/pipeline_metadata/) on every run
const pipelineMetadata = pipelineMetadataData as PipelineMetadata;

// Formats when the ETL last saw a source change, or 'Unknown' if it has no date for it
function getSourceUpdatedAt(city: City, source: SourceName) {
  const updatedAt = pipelineMetadata.sourceUpdatedAt[city]?.[source];
  return updatedAt ? formatDate(new Date(updatedAt)) : 'Unknown';
}

const COMPLETED_BIKE_LANE_SOURCES_LA: DataSource[] = [
  {
    label: 'LA GeoHub — LA City Bikeways',
    url: 'https://geohub.lacity.org/datasets/ladot::city-of-los-angeles-bikeways-1/about',
    updatedAt: getSourceUpdatedAt('Los Angeles', 'Bike Network'),
  },
];
const COMPLETED_BIKE_LANE_SOURCES_SF: DataSource[] = [
  {
    label: 'SFMTA Open Data — Bikeway Network',
    url: 'https://data.sf.gov/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data',
    updatedAt: getSourceUpdatedAt('San Francisco', 'Bike Network'),
  },
  {
    label: 'SFMTA Open Data — Slow Streets',
    url: 'https://data.sf.gov/Transportation/Slow-Streets/hkz3-itiu/about_data',
    updatedAt: getSourceUpdatedAt('San Francisco', 'Slow Streets'),
  },
];

const PIPELINE_BIKE_LANE_SOURCES_LA: DataSource[] = [
  {
    label: 'Pipeline Projects - Tracked Manually',
    updatedAt: getSourceUpdatedAt('Los Angeles', 'Baserow'),
  },
];
const PIPELINE_BIKE_LANE_SOURCES_SF: DataSource[] = [
  {
    label: 'Pipeline Projects - Tracked Manually',
    updatedAt: getSourceUpdatedAt('San Francisco', 'Baserow'),
  },
];

const HIGH_INJURY_NETWORK_SOURCES_LA: DataSource[] = [
  {
    label: 'Los Angeles Vision Zero High Injury Network',
    url: 'https://geohub.lacity.org/datasets/ladot::high-injury-network-2024/about?layer=10',
    updatedAt: 'Jan 7, 2026', // TODO: Automate on ETL pipeline like other sources
  },
];
const HIGH_INJURY_NETWORK_SOURCES_SF: DataSource[] = [
  {
    label: 'San Francisco Vision Zero High Injury Network',
    url: 'https://data.sf.gov/Health-and-Social-Services/Map-of-2024-High-Injury-Network/je98-scwe',
    updatedAt: 'Apr 13, 2026', // TODO: Automate on ETL pipeline like other sources
  },
];

function getDataSources(city: City): DataSourceEntry[] {
  const completedBikeLaneSources =
    city === 'Los Angeles'
      ? COMPLETED_BIKE_LANE_SOURCES_LA
      : COMPLETED_BIKE_LANE_SOURCES_SF;
  const pipelineBikeLaneSources =
    city === 'Los Angeles'
      ? PIPELINE_BIKE_LANE_SOURCES_LA
      : PIPELINE_BIKE_LANE_SOURCES_SF;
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
      sources: pipelineBikeLaneSources,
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
    },
  ];
}

function DataSources({ selectedCity }: { selectedCity: City }) {
  const dataSources = getDataSources(selectedCity);

  return (
    <ContentSection
      title="Data Sources"
      description={`Last processed: ${formatDate(new Date(pipelineMetadata.processedAt))}`}
    >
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
    </ContentSection>
  );
}

export default DataSources;
