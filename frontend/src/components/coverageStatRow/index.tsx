import CoverageStatCell from './CoverageStatCell';
import type { CoverageGaps } from '../../@types/coverageGap';
import { summarizePopulationCoverage } from '../../utils/calculations';

function CoverageStatRow({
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
      <section className="border-t border-gray-light pt-8">
        <h2 className="mb-2 font-bold text-2xl">Network Coverage</h2>
        <p className="mb-4 text-gray-dark">
          Coverage is defined by the proximity of the population to All Ages and
          Abilities infrastructure. For our analysis, we consider a citizen
          "covered" if they are within a 1/4 mile of such infrastructure.
        </p>
        <div className="flex flex-col gap-4 sm:flex-row">
          <CoverageStatCell
            label="Population with coverage"
            population={coveredPopulation}
            percent={coveredPercent}
          />
          <CoverageStatCell
            label="Population without coverage"
            population={uncoveredPopulation}
            percent={100 - coveredPercent}
          />
          <CoverageStatCell
            label="Population coverage in pipeline"
            population={pipelinePopulation}
            percent={pipelinePercent}
          />
        </div>
      </section>
    </div>
  );
}

export default CoverageStatRow;
