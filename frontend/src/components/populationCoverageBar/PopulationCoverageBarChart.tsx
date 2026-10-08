import { COLORS } from '../../utils/constants';
import type { PopulationCoverageSummary } from '../../@types/coverageGap';

const CHART_MAX_WIDTH = 420;

function PopulationCoverageBarChart({
  coverageSummary,
}: {
  coverageSummary: PopulationCoverageSummary;
}) {
  const { coveredPercent, pipelinePercent } = coverageSummary;

  const remainingPercent = Math.max(0, 100 - coveredPercent - pipelinePercent);

  const annotations = [
    {
      key: 'covered',
      percent: coveredPercent,
      label: 'Covered',
      color: COLORS.GREEN_DARK,
    },
    {
      key: 'pipeline',
      percent: pipelinePercent,
      label: 'In Pipeline',
      color: COLORS.ORANGE,
    },
  ].filter((annotation) => annotation.percent > 0);

  return (
    <div style={{ maxWidth: CHART_MAX_WIDTH }}>
      <div className="mb-1 flex flex-wrap items-baseline gap-x-4">
        {annotations.map((annotation) => (
          <span key={annotation.key} className="whitespace-nowrap">
            <span
              className="font-bold text-3xl leading-tight"
              style={{ color: annotation.color.trim() }}
            >
              {annotation.percent.toFixed(0)}%
            </span>{' '}
            <span className="text-sm text-gray">{annotation.label}</span>
          </span>
        ))}
      </div>

      <div className="h-7 flex rounded overflow-hidden">
        <div
          style={{
            height: '100%',
            background: COLORS.GREEN,
            width: `${coveredPercent}%`,
            transition: '250ms ease-out width',
          }}
        ></div>
        <div
          style={{
            height: '100%',
            background: COLORS.ORANGE,
            width: `${pipelinePercent}%`,
            transition: '250ms ease-out width',
            borderLeft: `1px solid white`,
            borderRight: `1px solid white`,
          }}
        ></div>
        <div
          style={{
            height: '100%',
            background: COLORS.GRAY_LIGHT,
            width: `${remainingPercent}%`,
            transition: '250ms ease-out width',
          }}
        ></div>
      </div>
    </div>
  );
}

export default PopulationCoverageBarChart;
