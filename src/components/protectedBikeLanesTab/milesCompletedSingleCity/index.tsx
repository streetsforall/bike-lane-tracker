import { Icon } from '@iconify/react';
import MilesCompletedSingleBarChart from './MilesCompletedSingleBarChart';
import type { ProjectYearlySum } from '../../../@types/project';

const DISPLAY_YEAR = Number(import.meta.env.VITE_DISPLAY_YEAR);

// TODO: Currently Displaying prorated miles because completion month data currently unreliable
function getPrevYearProratedMiles(milesByYear: ProjectYearlySum[]) {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  // Only show prorated miles if we are in the same year as DISPLAY_YEAR to ensure prorated monthly display is relevant.
  // Example: If we are in 02/2026 but still showing 2025 as DISPLAY_YEAR, there is no need to show prorated miles.
  if (currentYear !== DISPLAY_YEAR) {
    return null;
  } else {
    const prevYearData = milesByYear.find(
      (data) => data.year === DISPLAY_YEAR - 1,
    );

    return prevYearData ? (prevYearData.lane_miles / 12) * currentMonth : null;
  }
}

function MilesCompletedSingleCity({
  completedMilesByYear,
}: {
  completedMilesByYear: ProjectYearlySum[];
}) {
  const proratedMiles = getPrevYearProratedMiles(completedMilesByYear);

  return (
    <section>
      <div className="mb-6">
        <span className="text-2xl font-bold">Miles Completed Per Year</span>
      </div>

      <div className="h-full">
        <MilesCompletedSingleBarChart
          completedMilesByYear={completedMilesByYear}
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
