import type { CoverageGaps } from '../../../@types/coverageGap';
import { summarizePopulationCoverage } from '../../../utils/calculations';

function CoverageStats({
  coverageGapsData,
}: {
  coverageGapsData: CoverageGaps;
}) {
  const {
    coveredPopulation,
    coveredPercent,
    uncoveredPopulation,
    pipelinePopulation,
    pipelinePercent,
  } = summarizePopulationCoverage(coverageGapsData);

  return (
    <div>
      <h3 className="mb-2 font-bold text-xl">Network Coverage</h3>
      <p className="mb-4 text-gray-dark">
        Subtitle Subtitle Subtitle Subtitle Subtitle Subtitle Subtitle Subtitle
        Subtitle
      </p>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex-1 flex flex-col items-center rounded-lg border border-gray-light bg-white p-4">
          <span className="leading-tight text-lg">
            Population with coverage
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
            Population without coverage
          </span>
          <span className="leading-tight font-bold text-3xl">
            {Math.round(uncoveredPopulation).toLocaleString()}
          </span>
          <span className="leading-tight text-lg text-gray">
            {(100 - coveredPercent).toFixed(0)}% of total population
          </span>
        </div>

        <div className="flex-1 flex flex-col items-center rounded-lg border border-gray-light bg-white p-4">
          <span className="leading-tight text-lg">
            Population coverage in pipeline
          </span>
          <span className="leading-tight font-bold text-3xl">
            {Math.round(pipelinePopulation).toLocaleString()}
          </span>
          <span className="leading-tight text-lg text-gray">
            {pipelinePercent.toFixed(0)}% of total population
          </span>
        </div>
      </div>
    </div>
  );
}

export default CoverageStats;
