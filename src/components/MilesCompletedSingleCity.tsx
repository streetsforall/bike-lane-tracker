import MilesCompletedBarChart from './MilesCompletedBarChart';

export default function MilesCompletedSingleCity() {
  return (
    <div>
      <div className="text-start">
        <span className="text-2xl font-bold mb-4">Miles Completed</span>
      </div>

      <MilesCompletedBarChart />
      <div className="bg-gray-50 p-4 rounded-lg mt-4">
        <span>
          At this time last year, 7.8 miles of protected bike lanes had been
          completed.
        </span>
      </div>
    </div>
  );
}
