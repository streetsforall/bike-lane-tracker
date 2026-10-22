import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { type ChartDataset, type ChartOptions } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Bar } from 'react-chartjs-2';
import {
  BREAKPOINTS,
  CHART_YEAR_RANGE_LONG,
  DEFAULT_YEAR,
  COLORS,
  FONT,
  LINE_HEIGHT,
} from '../../utils/constants';
import { getRoundedScaleMaxMiles } from '../../utils/styling';

import type { LaneMilesByYear } from '../../@types/project';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend,
  ChartDataLabels,
);

// set chart font globally
ChartJS.defaults.font.family = FONT;
ChartJS.defaults.font.lineHeight = LINE_HEIGHT;

function isLastIndex(index: number, array: LaneMilesByYear[]) {
  return index === array.length - 1;
}

function MilesCompletedSingleBarChart({
  completedMilesByYear,
}: {
  completedMilesByYear: LaneMilesByYear[];
}) {
  const maxYear = DEFAULT_YEAR;
  const windowStartYear = maxYear - CHART_YEAR_RANGE_LONG + 1;

  const filteredMilesByYear = completedMilesByYear
    .filter(
      (entry) =>
        entry.completionYear >= windowStartYear &&
        entry.completionYear <= maxYear,
    )
    .sort((a, b) => a.completionYear - b.completionYear);

  const maxMiles = Math.max(
    ...filteredMilesByYear.map((data) => data.laneMiles),
    0,
  );
  // leave headroom above the tallest bar so its annotation isn't cut off
  const scaleMaxMiles = getRoundedScaleMaxMiles(maxMiles, 5, maxMiles * 0.15);

  const datasets: ChartDataset<'bar', LaneMilesByYear[]>[] = [
    {
      label: 'Miles',
      data: filteredMilesByYear,
      parsing: { xAxisKey: 'completionYear', yAxisKey: 'laneMiles' },
      backgroundColor: function (context) {
        return isLastIndex(context.dataIndex, filteredMilesByYear)
          ? COLORS.GREEN
          : COLORS.GREEN_LIGHT;
      },
      borderRadius: 8,
      borderWidth: 0,
    },
  ];

  const data = {
    labels: filteredMilesByYear.map((entry) => entry.completionYear.toString()),
    datasets: datasets,
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    events: [], // disable interactions
    layout: {
      // room for the rotated small-screen labels above the tallest bar and
      // right of the last bar (only fires when chart renders / resizes)
      padding: () =>
        window.innerWidth < BREAKPOINTS.SM ? { top: 20, right: 16 } : 0,
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: COLORS.BLACK,
          font: {
            size: 12,
          },
          padding: 0,
        },
      },
      y: {
        grid: {
          color: (context) => {
            // color the x-axis grid line black
            return context.tick.value === 0 ? COLORS.BLACK : COLORS.GRAY_LIGHT;
          },
        },
        ticks: {
          align: 'start',
          color: COLORS.BLACK,
          font: {
            size: 12,
          },
          stepSize: 5,
          callback: function (value) {
            return value + ' mi';
          },
        },
        max: scaleMaxMiles,
      },
    },
    plugins: {
      datalabels: {
        align: 'end',
        anchor: 'end',
        color: function (context) {
          return isLastIndex(context.dataIndex, filteredMilesByYear)
            ? COLORS.BLACK
            : COLORS.GRAY_DARK;
        },
        font: function (context) {
          return {
            size: isLastIndex(context.dataIndex, filteredMilesByYear) ? 16 : 12,
            weight: 'bold',
          };
        },
        formatter: function (value) {
          return value.laneMiles?.toFixed(1) + ' mi';
        },
        rotation: () => {
          // rendering options based on window size (only fires when chart renders / resizes)
          return window.innerWidth < BREAKPOINTS.SM ? 315 : 0;
        },
      },
      legend: {
        display: false,
        position: 'top' as const,
      },
      title: {
        display: false,
      },
      tooltip: {
        enabled: false,
      },
    },
  };

  return (
    <div className="h-64">
      <Bar options={options} data={data} />
    </div>
  );
}

export default MilesCompletedSingleBarChart;
