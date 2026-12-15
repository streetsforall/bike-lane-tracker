import SummaryStat from './SummaryStat';
import type { CoverageGaps } from '../../@types/coverageGap';
import type { Projects } from '../../@types/project';
import {
  summarizeCompletedLaneMilesByYear,
  summarizePopulationCoverage,
  summarizeLaneMilesByStatus,
} from '../../utils/calculations';
import { formatNumber } from '../../utils/formatting';
import { CITY_MAP, DEFAULT_YEAR, type City } from '../../utils/constants';

function SummaryStats({
  city,
  projects,
  coverageGapsData,
}: {
  city: City;
  projects: Projects;
  coverageGapsData: CoverageGaps;
}) {
  const displayYearData = summarizeCompletedLaneMilesByYear(projects).find(
    (data) => data.completionYear === DEFAULT_YEAR,
  );

  const { uncoveredPopulation, totalPopulation } =
    summarizePopulationCoverage(coverageGapsData);

  const allAgesLaneMiles = summarizeLaneMilesByStatus(projects).complete;
  const { totalLaneMiles } = CITY_MAP[city];
  const allAgesPercent = (allAgesLaneMiles / totalLaneMiles) * 100;

  return (
    <div className="grid grid-cols-1 divide-y divide-gray-light lg:grid-cols-3 lg:gap-x-8 lg:divide-y-0">
      <SummaryStat
        title={`${DEFAULT_YEAR} bike network growth`}
        percent={
          displayYearData
            ? `+${((displayYearData.laneMiles / (allAgesLaneMiles - displayYearData.laneMiles)) * 100).toFixed(1)}%`
            : 'N/A'
        }
        subtitle={`All ages lane miles completed in ${DEFAULT_YEAR}`}
      >
        <span className="leading-tight font-bold text-2xl sm:text-4xl">
          {displayYearData
            ? `${displayYearData.laneMiles.toFixed(1)} lane miles`
            : 'N/A'}
        </span>
      </SummaryStat>

      <SummaryStat
        title="Residents not covered by network"
        percent={
          totalPopulation
            ? `${((uncoveredPopulation / totalPopulation) * 100).toFixed(1)}%`
            : 'N/A'
        }
        subtitle="City residents not within 1/4 mile of an all ages bike lane"
      >
        <span className="leading-tight font-bold text-2xl sm:text-4xl">
          {`${formatNumber(Math.round(uncoveredPopulation))} people`}
        </span>
      </SummaryStat>

      <SummaryStat
        title="Streets safe to bike on"
        percent={`${formatNumber(Math.round(allAgesLaneMiles))} of ${formatNumber(totalLaneMiles)} lane miles`}
        subtitle={`Percent of city lane miles that include an all ages bikeway`}
      >
        <span className="leading-tight font-bold text-2xl sm:text-4xl">
          {allAgesPercent.toFixed(1)}%
        </span>
      </SummaryStat>
    </div>
  );
}

export default SummaryStats;
