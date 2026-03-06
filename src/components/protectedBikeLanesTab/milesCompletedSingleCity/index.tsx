import MilesCompletedSingleBarChart from './MilesCompletedSingleBarChart';

import type { RawProjectSum } from '../../../@types/rawProject';

// TODO: can we include reliable monthly calculations given the data we have?
// If not, do we feel comfortable displaying prorated miles?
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
        <div className="bg-gray-blue-light p-4 rounded-lg mt-4">
          <span>
            {/* TODO: Select Icon library. Using HTML info code as placeholder */}
            <span className="text-xl mr-1">&#9432;</span> At this time last
            year, {proratedMiles.toFixed(1)} miles of protected bike lanes had
            been completed.
          </span>
        </div>
      )}
    </section>
  );
}

export default MilesCompletedSingleCity;
