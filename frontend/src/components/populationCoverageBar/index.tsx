import PopulationCoverageBarChart from './PopulationCoverageBarChart';
import type { CoverageGaps } from '../../@types/coverageGap';
import { summarizePopulationCoverage } from '../../utils/calculations';

function PopulationCoverageBar({
  coverageGapsData,
}: {
  coverageGapsData: CoverageGaps;
}) {
  const coverageSummary = summarizePopulationCoverage(coverageGapsData);

  return <PopulationCoverageBarChart coverageSummary={coverageSummary} />;
}

export default PopulationCoverageBar;
