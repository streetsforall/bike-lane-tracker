import CoverageStatCell from './CoverageStatCell';
import ContentSection from '../shared/ContentSection';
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
    <ContentSection
      title="Network Coverage"
      description={`Coverage is defined by the proximity of the population to All Ages and Abilities infrastructure. For our analysis, we consider a resident "covered" if they are within a 1/4 mile of such infrastructure.`}
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <CoverageStatCell
          color="green"
          label="Population with coverage"
          population={coveredPopulation}
          percent={coveredPercent}
        />
        <CoverageStatCell
          color="red"
          label="Population without coverage"
          population={uncoveredPopulation}
          percent={100 - coveredPercent}
        />
        <CoverageStatCell
          color="purple"
          label="Population coverage in pipeline"
          population={pipelinePopulation}
          percent={pipelinePercent}
        />
      </div>
    </ContentSection>
  );
}

export default CoverageStatRow;
