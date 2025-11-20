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
import { milesCompletedDummyData } from '../data/milesCompleted';
import type { MilesCompleted } from '../@types/milesCompleted';

const HARDCODE_MAX_MILES = 15;

// color variables from css
const PURLE_DARK = getComputedStyle(document.documentElement).getPropertyValue(
  '--color-chart-purple-dark',
);
const PURLE_LIGHT = getComputedStyle(document.documentElement).getPropertyValue(
  '--color-chart-purple-light',
);
const BLACK = getComputedStyle(document.documentElement).getPropertyValue(
  '--color-chart-black',
);
const DEFAULT_BORDER_COLOR = getComputedStyle(
  document.documentElement,
).getPropertyValue('--color-chart-border');
const DEFAULT_FONT_COLOR = getComputedStyle(
  document.documentElement,
).getPropertyValue('--color-chart-font');

// font variables from css
const FONT_TYPE = getComputedStyle(document.documentElement).getPropertyValue(
  '--font-sans',
);
const LINE_HEIGHT = 1;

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
ChartJS.defaults.font.family = FONT_TYPE;
ChartJS.defaults.font.lineHeight = LINE_HEIGHT;

const isLastIndex = (index: number) =>
  index === milesCompletedDummyData.length - 1;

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
        color: BLACK,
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
          return context.tick.value === 0 ? BLACK : DEFAULT_BORDER_COLOR;
        },
      },
      ticks: {
        align: 'start',
        color: BLACK,
        font: {
          size: 12,
        },
        stepSize: 5,
        callback: function (value) {
          return value + ' mi';
        },
      },
      max: HARDCODE_MAX_MILES,
    },
  },
  plugins: {
    datalabels: {
      align: 'end',
      anchor: 'end',
      color: function (context) {
        return isLastIndex(context.dataIndex) ? BLACK : DEFAULT_FONT_COLOR;
      },
      font: function (context) {
        return {
          size: isLastIndex(context.dataIndex) ? 16 : 12,
          weight: 'bold',
        };
      },
      formatter: function (value) {
        return value.miles + ' mi';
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

const datasets: ChartDataset<'bar', MilesCompleted[]>[] = [
  {
    label: 'Miles',
    data: milesCompletedDummyData,
    parsing: { xAxisKey: 'year', yAxisKey: 'miles' },
    backgroundColor: function (context) {
      return isLastIndex(context.dataIndex) ? PURLE_DARK : PURLE_LIGHT;
    },
    borderRadius: 8,
    borderWidth: 0,
  },
];

const data = {
  labels: milesCompletedDummyData.map((entry) => entry.year.toString()),
  datasets: datasets,
};

export default function MilesCompletedBarChart() {
  return <Bar options={options} data={data} />;
}
