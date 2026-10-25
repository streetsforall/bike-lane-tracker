import { useState } from 'react';
import MilesCompletedMultiBarChart from './MilesCompletedMultiBarChart';
import type {
  MilesCompleted,
  MilesCompletedMetric,
} from '../../@types/milesCompleted';
import { formatDate } from '../../utils/formatting';

function MilesCompletedMultiCity({
  milesCompletedTotals,
}: {
  milesCompletedTotals: MilesCompleted[];
}) {
  const [selectedMetric, setSelectedMetric] =
    useState<MilesCompletedMetric>('laneMiles');

  const lastUpdatedAt = new Date(
    Math.max(
      ...milesCompletedTotals.map(({ updatedAt }) =>
        new Date(updatedAt).getTime(),
      ),
    ),
  );

  return (
    <section>
      <div className="mb-4 sm:mb-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-4">
          <span className="text-2xl font-bold">Lane Miles vs Peer Cities</span>
          <div className="inline-flex items-center rounded-lg border border-gray-light bg-white p-1">
            <button
              type="button"
              onClick={() => setSelectedMetric('laneMiles')}
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                selectedMetric === 'laneMiles'
                  ? 'bg-orange-light text-black'
                  : 'text-gray hover:text-black'
              }`}
            >
              Lane Miles
            </button>

            <button
              type="button"
              onClick={() => setSelectedMetric('laneMilesPer100kPopulation')}
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                selectedMetric === 'laneMilesPer100kPopulation'
                  ? 'bg-orange-light text-black'
                  : 'text-gray hover:text-black'
              }`}
            >
              Per 100k Population
            </button>
          </div>
        </div>
      </div>

      <div className="h-full">
        <MilesCompletedMultiBarChart
          selectedMetric={selectedMetric}
          milesCompletedTotals={milesCompletedTotals}
        />
      </div>

      <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-gray">
        <li>Chart last updated: {formatDate(lastUpdatedAt)}.</li>
        <li>
          The data used in this chart is maintained manually. The chart may not
          reflect the most current status for all locations.
        </li>
        <li>
          2025 census population totals used for the &quot;Per 100k
          Population&quot; chart.
        </li>
      </ul>
    </section>
  );
}

export default MilesCompletedMultiCity;
