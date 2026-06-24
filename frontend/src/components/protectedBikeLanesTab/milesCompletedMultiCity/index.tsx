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
    useState<MilesCompletedMetric>('lane_miles');

  return (
    <section>
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-2xl font-bold">Completed vs Peer Cities</span>

          <div className="inline-flex items-center rounded-full border border-gray-light bg-white p-1">
            <button
              type="button"
              onClick={() => setSelectedMetric('lane_miles')}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                selectedMetric === 'lane_miles'
                  ? 'bg-orange-light text-black'
                  : 'text-gray hover:text-black'
              }`}
            >
              Lane Miles
            </button>

            <button
              type="button"
              onClick={() =>
                setSelectedMetric('lane_miles_per_100k_population')
              }
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                selectedMetric === 'lane_miles_per_100k_population'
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
