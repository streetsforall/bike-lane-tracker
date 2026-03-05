import MilesCompletedSingleBarChart from './MilesCompletedSingleBarChart';

import type { RawProjectSum } from '../../../@types/rawProject';

const HARDCODE_MILES_COMPLETED = 7.8;

function MilesCompletedSingleCity({
  completedMilesPerYear,
}: {
  completedMilesPerYear: RawProjectSum[];
}) {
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

      <div className="bg-gray-blue-light p-4 rounded-lg mt-4">
        <span>
          {/* TODO: Select Icon library. Using HTML info code as placeholder */}
          <span className="text-xl mr-1">&#9432;</span> At this time last year,{' '}
          {HARDCODE_MILES_COMPLETED} miles of protected bike lanes had been
          completed.
        </span>
      </div>
    </section>
  );
}

export default MilesCompletedSingleCity;
