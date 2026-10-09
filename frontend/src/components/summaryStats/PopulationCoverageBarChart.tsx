import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Tooltip,
} from 'chart.js';
import { type ChartDataset, type ChartOptions } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { COLORS, FONT, LINE_HEIGHT } from '../../utils/constants';
import type { PopulationCoverageSummary } from '../../@types/coverageGap';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Tooltip,
);

// set chart font globally
ChartJS.defaults.font.family = FONT;
ChartJS.defaults.font.lineHeight = LINE_HEIGHT;

const BAR_RADIUS = 6;
const SURFACE_GAP_WIDTH = 2;
const CHART_MAX_WIDTH = 420;

const SEGMENTS = [
  { key: 'covered', label: 'Covered', color: COLORS.GREEN },
  { key: 'pipeline', label: 'Pipeline', color: COLORS.ORANGE },
  { key: 'remaining', label: 'Remaining', color: COLORS.GRAY_LIGHT },
] as const;

function PopulationCoverageBarChart({
  coverageSummary,
}: {
  coverageSummary: PopulationCoverageSummary;
}) {
  const { coveredPercent, pipelinePercent } = coverageSummary;

  const remainingPercent = Math.max(0, 100 - coveredPercent - pipelinePercent);

  const percentValues = [coveredPercent, pipelinePercent, remainingPercent];

  const firstVisibleIndex = percentValues.findIndex((value) => value > 0);
  const lastVisibleIndex =
    percentValues.length -
    1 -
    [...percentValues].reverse().findIndex((value) => value > 0);

  const datasets: ChartDataset<'bar', number[]>[] = SEGMENTS.map(
    (segment, index) => ({
      label: segment.label,
      data: [percentValues[index]],
      backgroundColor: segment.color,
      // fill the canvas height so there's no built-in padding between the bar
      // and the annotations above it
      barPercentage: 1,
      categoryPercentage: 1,
      borderColor: COLORS.WHITE,
      borderSkipped: false,
      borderWidth: {
        top: 0,
        bottom: 0,
        right: 0,
        left:
          index !== firstVisibleIndex && percentValues[index] > 0
            ? SURFACE_GAP_WIDTH
            : 0,
      },
      borderRadius: {
        topLeft: index === firstVisibleIndex ? BAR_RADIUS : 0,
        bottomLeft: index === firstVisibleIndex ? BAR_RADIUS : 0,
        topRight: index === lastVisibleIndex ? BAR_RADIUS : 0,
        bottomRight: index === lastVisibleIndex ? BAR_RADIUS : 0,
      },
    }),
  );

  const data = {
    labels: [''],
    datasets,
  };

  const options: ChartOptions<'bar'> = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    // the x scale must map 0-100 exactly onto the canvas edges with no
    // tick-label padding so the bar fills its container.
    layout: {
      padding: 0,
    },
    scales: {
      x: {
        stacked: true,
        min: 0,
        max: 100,
        display: false,
      },
      y: {
        stacked: true,
        display: false,
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      // chartjs-plugin-datalabels is registered globally by sibling charts on
      // this page, so it must be disabled explicitly here or it renders raw
      // stacked values on every segment.
      datalabels: {
        display: false,
      },
      tooltip: { enabled: false },
    },
  };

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

      <div className="h-7">
        <Bar options={options} data={data} />
      </div>
    </div>
  );
}

export default PopulationCoverageBarChart;
