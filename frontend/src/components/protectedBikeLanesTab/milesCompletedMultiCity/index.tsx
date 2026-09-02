import { useState } from 'react';
import MilesCompletedMultiBarChart from './MilesCompletedMultiBarChart';
import type {
  MilesCompleted,
  MilesCompletedMetric,
} from '../../../@types/milesCompleted';

function MilesCompletedMultiCity({
  milesCompletedTotals,
}: {
  milesCompletedTotals: MilesCompleted[];
}) {
  const [selectedMetric, setSelectedMetric] =
    useState<MilesCompletedMetric>('laneMiles');

  return (
    <section>
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-2xl font-bold">Completed vs Peer Cities</span>

          <div className="inline-flex items-center rounded-full border border-gray-light bg-white p-1">
            <button
              type="button"
              onClick={() => setSelectedMetric('laneMiles')}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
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
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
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
    </section>
  );
}

export default MilesCompletedMultiCity;
