import type { CoverageGaps } from '../../../@types/coverageGap';
import { summarizePopulationCoverage } from '../../../utils/calculations';

function NetworkGapsStats({
  coverageGapsData,
}: {
  coverageGapsData: CoverageGaps;
}) {
  const { coveredPopulation, uncoveredPopulation, coveredPercent } =
    summarizePopulationCoverage(coverageGapsData);

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <div className="flex-1 rounded-lg bg-gray-blue-light p-4">
        <span className="block text-lg text-gray">
          Population within .25 miles
        </span>
        <span className="block text-3xl font-bold">
          {Math.round(coveredPopulation).toLocaleString()}
        </span>
        <span className="block text-lg text-gray">
          {coveredPercent.toFixed(0)}% of total population
        </span>
      </div>

      <div className="flex-1 rounded-lg bg-gray-blue-light p-4">
        <span className="block text-lg text-gray">
          Population not within .25 miles
        </span>
        <span className="block text-3xl font-bold">
          {Math.round(uncoveredPopulation).toLocaleString()}
        </span>
        <span className="block text-lg text-gray">
          {(100 - coveredPercent).toFixed(0)}% of total population
        </span>
      </div>
    </div>
  );
}

export default NetworkGapsStats;
