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
  BAR_CHART_YEAR_RANGE,
  DEFAULT_YEAR,
  COLORS,
  FONT,
  LINE_HEIGHT,
} from '../../../utils/constants';
import { getRoundedScaleMaxMiles } from '../../../utils/styling';

import type { MilesCompleted } from '../../../@types/milesCompleted';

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

function isLastIndex(index: number, array: MilesCompleted[]) {
  return index === array.length - 1;
}

function MilesCompletedSingleBarChart({
  completedMilesByYear,
}: {
  completedMilesByYear: MilesCompleted[];
}) {
  const maxYear = DEFAULT_YEAR;
  const windowStartYear = maxYear - BAR_CHART_YEAR_RANGE + 1;

  const filteredMilesByYear = completedMilesByYear
    .filter(
      (entry) =>
        entry.completion_year >= windowStartYear &&
        entry.completion_year <= maxYear,
    )
    .sort((a, b) => a.completion_year - b.completion_year);

  const scaleMaxMiles = getRoundedScaleMaxMiles(
    Math.max(...filteredMilesByYear.map((data) => data.lane_miles), 0),
  );

  const datasets: ChartDataset<'bar', MilesCompleted[]>[] = [
    {
      label: 'Miles',
      data: filteredMilesByYear,
      parsing: { xAxisKey: 'completion_year', yAxisKey: 'lane_miles' },
      backgroundColor: function (context) {
        return isLastIndex(context.dataIndex, filteredMilesByYear)
          ? COLORS.PURPLE_DARK
          : COLORS.PURPLE_LIGHT;
      },
      borderRadius: 8,
      borderWidth: 0,
    },
  ];

  const data = {
    labels: filteredMilesByYear.map((entry) =>
      entry.completion_year.toString(),
    ),
    datasets: datasets,
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    events: [], // disable interactions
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
          return value.lane_miles?.toFixed(1) + ' mi';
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
