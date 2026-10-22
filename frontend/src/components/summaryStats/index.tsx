import SummaryStat from './SummaryStat';
import bikerIcon from '../../assets/biker-icon.png';
import networkIcon from '../../assets/network-icon.png';
import protectedBikewaysTotalsData from '../../data/protectedBikewaysTotals.json';
import type { CoverageGaps } from '../../@types/coverageGap';
import type { MilesCompleted } from '../../@types/milesCompleted';
import { summarizePopulationCoverage } from '../../utils/calculations';
import { formatNumber } from '../../utils/formatting';
import { DEFAULT_YEAR, type City } from '../../utils/constants';

function SummaryStats({
  selectedCity,
  coverageGapsData,
}: {
  selectedCity: City;
  coverageGapsData: CoverageGaps;
}) {
  const milesCompletedTotalsData =
    protectedBikewaysTotalsData as MilesCompleted[];

  const displayYearData = milesCompletedTotalsData.find(
    (data) =>
      data.city === selectedCity && data.completionYear === DEFAULT_YEAR,
  );

  const { uncoveredPopulation } = summarizePopulationCoverage(coverageGapsData);

  return (
    <div className="grid grid-cols-2 gap-x-8 border-gray-light pb-6">
      <SummaryStat
        icon={bikerIcon}
        title="New Protected Bike Lanes"
        subtitle={`Protected bike lanes completed in ${DEFAULT_YEAR} (in lane miles)`}
      >
        <span className="leading-tight font-bold text-4xl">
          {displayYearData
            ? `${displayYearData.laneMiles.toFixed(1)} miles`
            : 'N/A'}
        </span>
      </SummaryStat>

      <SummaryStat
        icon={networkIcon}
        title="Citizens Not Covered by Network"
        subtitle="City residents not within 1/4 mile of a protected bike lane"
      >
        <span className="leading-tight font-bold text-4xl">
          {`${formatNumber(Math.round(uncoveredPopulation))} people`}
        </span>
      </SummaryStat>
    </div>
  );
}

export default SummaryStats;
