import { Icon } from '@iconify/react';
import MilesCompletedSingleBarChart from './MilesCompletedSingleBarChart';
import type { MilesCompleted } from '../../../@types/milesCompleted';
import { DEFAULT_YEAR } from '../../../utils/constants';
import type { City } from '../../../utils/constants';

// TODO: Currently Displaying prorated miles because completion month data currently unreliable
function getPrevYearProratedMiles(milesByYear: MilesCompleted[]) {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  // Only show prorated miles if we are in the same year as DEFAULT_YEAR to ensure prorated monthly display is relevant.
  // Example: If we are in 02/2026 but still showing 2025 as DEFAULT_YEAR, there is no need to show prorated miles.
  if (currentYear !== DEFAULT_YEAR) {
    return null;
  } else {
    const prevYearData = milesByYear.find(
      (data) => data.completion_year === DEFAULT_YEAR - 1,
    );

    return prevYearData ? (prevYearData.lane_miles / 12) * currentMonth : null;
  }
}

function MilesCompletedSingleCity({
  selectedCity,
  milesCompletedTotals,
}: {
  selectedCity: City;
  milesCompletedTotals: MilesCompleted[];
}) {
  const cityMilesByYear = milesCompletedTotals
    .filter((row) => row.city === selectedCity)
    .sort((a, b) => a.completion_year - b.completion_year);

  const proratedMiles = getPrevYearProratedMiles(cityMilesByYear);

  return (
    <section>
      <div className="mb-6">
        <span className="text-2xl font-bold">Miles Completed Per Year</span>
      </div>

      <div className="h-full">
        <MilesCompletedSingleBarChart completedMilesByYear={cityMilesByYear} />
      </div>

      {proratedMiles !== null && (
        <div className="flex items-center bg-gray-blue-light p-4 rounded-lg mt-4">
          <Icon icon="material-symbols:info-outline" className="text-xl mr-1" />
          <span>
            At this time last year, {proratedMiles?.toFixed(1)} miles of
            protected bike lanes had been completed.
          </span>
        </div>
      )}
    </section>
  );
}

export default MilesCompletedSingleCity;
