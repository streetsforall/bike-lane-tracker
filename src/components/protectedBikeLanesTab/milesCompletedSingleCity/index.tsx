import { Icon } from '@iconify/react';
import MilesCompletedSingleBarChart from './MilesCompletedSingleBarChart';
import type { RawProjectSum } from '../../../@types/rawProject';

// TODO: Currently Displaying prorated miles because completion month data currently unreliable
function getPrevYearProratedMiles(milesCompletedPerYear: RawProjectSum[]) {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const prevYearData = milesCompletedPerYear.find(
    (data) => data.year === currentYear - 1,
  );

  if (prevYearData === undefined) {
    return null;
  }

  return (prevYearData.length_miles / 12) * currentMonth;
}

function MilesCompletedSingleCity({
  completedMilesPerYear,
}: {
  completedMilesPerYear: RawProjectSum[];
}) {
  const proratedMiles = getPrevYearProratedMiles(completedMilesPerYear);

  return (
    <section>
      <div className="mb-6">
        <span className="text-2xl font-bold">Miles Completed Per Year</span>
      </div>

      <div className="h-full">
        <MilesCompletedSingleBarChart
          completedMilesPerYear={completedMilesPerYear}
        />
      </div>

      {proratedMiles !== null && (
        <div className="flex items-center bg-gray-blue-light p-4 rounded-lg mt-4">
          <Icon icon="material-symbols:info-outline" className="text-xl mr-1" />
          <span>
            At this time last year, {proratedMiles.toFixed(1)} miles of
            protected bike lanes had been completed.
          </span>
        </div>
      )}
    </section>
  );
}

export default MilesCompletedSingleCity;
