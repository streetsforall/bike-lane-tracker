import MilesCompletedBarChart from './MilesCompletedBarChart';

export default function MilesCompletedSingleCity() {
  return (
    <div>
      <div className="h-64">
        <MilesCompletedBarChart />
      </div>

      <div className="bg-gray-50 p-4 rounded-lg mt-4">
        <span>
          At this time last year, 7.8 miles of protected bike lanes had been
          completed.
        </span>
      </div>
    </div>
  );
}
