import { formatNumber } from '../../utils/formatting';

function CoverageStatCell({
  label,
  population,
  percent,
}: {
  label: string;
  population: number;
  percent: number;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center rounded-lg border border-gray-light bg-white p-4 text-center">
      <span className="leading-tight text-lg">{label}</span>
      <span className="leading-tight font-bold text-3xl">
        {formatNumber(Math.round(population))}
      </span>
      <span className="leading-tight text-lg text-gray">
        {percent.toFixed(0)}% of total population
      </span>
    </div>
  );
}

export default CoverageStatCell;
