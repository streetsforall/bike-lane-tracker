import type { CoverageGaps } from '../../../@types/coverageGap';
import { summarizePopulationCoverage } from '../../../utils/calculations';

function CoverageGapsByStatusStats({
  coverageGapsData,
}: {
  coverageGapsData: CoverageGaps;
}) {
  const {
    constructionPopulation,
    planningPopulation,
    stalledPopulation,
    totalPopulation,
  } = summarizePopulationCoverage(coverageGapsData);

  const stats = [
    { label: 'Construction', population: constructionPopulation },
    { label: 'Planning', population: planningPopulation },
    { label: 'Stalled', population: stalledPopulation },
  ];

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      {stats.map(({ label, population }) => (
        <div
          key={label}
          className="flex-1 flex flex-col items-center rounded-lg border border-gray-light bg-white p-4"
        >
          <span className="leading-tight text-lg">
            {label} Access Population
          </span>
          <span className="leading-tight font-bold text-3xl">
            {Math.round(population).toLocaleString()}
          </span>
          <span className="leading-tight text-lg text-gray">
            {(totalPopulation
              ? (population / totalPopulation) * 100
              : 0
            ).toFixed(0)}
            % of total population
          </span>
        </div>
      ))}
    </div>
  );
}

export default CoverageGapsByStatusStats;
