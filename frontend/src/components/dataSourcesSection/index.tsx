import type { City } from '../../utils/constants';
import { getDataSources } from '../../utils/dataSources';
import { formatDate } from '../../utils/formatting';

function DataSourcesSection({ selectedCity }: { selectedCity: City }) {
  const dataSources = getDataSources(selectedCity);

  return (
    <section className="border-t border-gray-light pt-8">
      <h2 className="mb-6 font-bold text-2xl">Data Sources</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dataSources.map((dataSource) => (
          <div
            key={dataSource.id}
            className="flex flex-col gap-3 rounded-lg border border-gray-light p-4"
          >
            <span className="font-bold text-lg">{dataSource.title}</span>

            <dl className="flex flex-col gap-1">
              <div>
                <dt className="inline font-medium">
                  Source{dataSource.sources.length > 1 ? 's' : ''}:{' '}
                </dt>
                <dd className="inline text-gray">
                  {dataSource.sources.join(', ')}
                </dd>
              </div>

              <div>
                <dt className="inline font-medium">Source updated at: </dt>
                <dd className="inline text-gray">
                  {dataSource.sourceUpdatedAt}
                </dd>
              </div>

              <div>
                <dt className="inline font-medium">Last processed: </dt>
                <dd className="inline text-gray">
                  {formatDate(dataSource.lastProcessedDate)}
                </dd>
              </div>

              <div>
                <dt className="inline font-medium">Manually input data: </dt>
                <dd className="inline text-gray">{dataSource.manuallyInput}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

export default DataSourcesSection;
