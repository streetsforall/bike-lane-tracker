import type { CoverageGaps } from '../../../@types/coverageGap';
import { summarizePopulationCoverage } from '../../../utils/calculations';

function CoverageGapsStats({
  coverageGapsData,
}: {
  coverageGapsData: CoverageGaps;
}) {
  const { coveredPopulation, uncoveredPopulation, coveredPercent } =
    summarizePopulationCoverage(coverageGapsData);

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <div className="flex-1 flex flex-col items-center rounded-lg border border-gray-light bg-white p-4">
        <span className="leading-tight text-lg">
          Population within .25 miles
        </span>
        <span className="leading-tight font-bold text-3xl">
          {Math.round(coveredPopulation).toLocaleString()}
        </span>
        <span className="leading-tight text-lg text-gray">
          {coveredPercent.toFixed(0)}% of total population
        </span>
      </div>

      <div className="flex-1 flex flex-col items-center rounded-lg border border-gray-light bg-white p-4">
        <span className="leading-tight text-lg">
          Population not within .25 miles
        </span>
        <span className="leading-tight font-bold text-3xl">
          {Math.round(uncoveredPopulation).toLocaleString()}
        </span>
        <span className="leading-tight text-lg text-gray">
          {(100 - coveredPercent).toFixed(0)}% of total population
        </span>
      </div>
    </div>
  );
}

export default CoverageGapsStats;
