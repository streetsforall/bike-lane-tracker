import { formatNumber } from '../../utils/formatting';

// Matches the map's colors: completed coverage, gaps, and pipeline projects
const STAT_COLOR_CLASSES = {
  green: 'text-green',
  red: 'text-red',
  purple: 'text-purple-dark',
} as const;

type StatColor = keyof typeof STAT_COLOR_CLASSES;

function CoverageStatCell({
  label,
  population,
  percent,
  color,
}: {
  label: string;
  population: number;
  percent: number;
  color: StatColor;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-gray-light bg-white p-4 text-center">
      <span className="leading-tight sm:text-lg">{label}</span>
      <span
        className={`text-2xl font-bold leading-tight sm:text-3xl ${STAT_COLOR_CLASSES[color]}`}
      >
        {formatNumber(Math.round(population))}
      </span>
      <span className="text leading-tight text-gray">
        {percent.toFixed(0)}% of total population
      </span>
    </div>
  );
}

export default CoverageStatCell;
