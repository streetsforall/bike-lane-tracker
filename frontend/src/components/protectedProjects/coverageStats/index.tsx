import CoverageStat from './CoverageStat';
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
        <CoverageStat
          label="Population with coverage"
          population={coveredPopulation}
          percent={coveredPercent}
        />
        <CoverageStat
          label="Population without coverage"
          population={uncoveredPopulation}
          percent={100 - coveredPercent}
        />
        <CoverageStat
          label="Population coverage in pipeline"
          population={pipelinePopulation}
          percent={pipelinePercent}
        />
      </div>
    </div>
  );
}

export default CoverageStats;
