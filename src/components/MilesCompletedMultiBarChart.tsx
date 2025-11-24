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

const getPropertyFromCss = (variableName: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(variableName);

// variables from css
const PURLE_DARK = getPropertyFromCss('--color-purple-dark');
const GREEN = getPropertyFromCss('--color-green');
const BLUE = getPropertyFromCss('--color-blue');
const BLACK = getPropertyFromCss('--color-black');
const DEFAULT_BORDER_COLOR = getPropertyFromCss('--color-gray-light');
const FONT_TYPE = getPropertyFromCss('--font-sans');

// chart config constants
const HARDCODE_MAX_MILES = 15;
const LINE_HEIGHT = 1;

const CITY_COLOR_MAP: Record<string, string> = {
  Austin: GREEN,
  Seattle: BLUE,
  'San Francisco': PURLE_DARK,
};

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

const filteredData = milesCompletedDummyData
  .filter((entry) => entry.year >= 2023)
  .sort((a, b) => a.year - b.year);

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
      color: BLACK,
      formatter: function (value) {
        return value.miles + ' mi';
      },
      font: {
        size: 16,
        weight: 'bold',
      },
    },
    legend: {
      align: 'start',
      display: true,
      labels: {
        boxWidth: 20,
        boxHeight: 20,
        useBorderRadius: true,
        borderRadius: 4,
        color: BLACK,
        font: {
          weight: 'bold',
        },
        padding: 10,
      },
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

const datasets: ChartDataset<'bar', MilesCompleted[]>[] = Object.entries(
  CITY_COLOR_MAP,
).map(([city, color]) => ({
  label: city,
  data: filteredData.filter((entry) => entry.city === city),
  parsing: { xAxisKey: 'year', yAxisKey: 'miles' },
  backgroundColor: color,
  borderRadius: 8,
  borderWidth: 0,
}));

const distinctYears = Array.from(
  new Set(filteredData.map((entry) => entry.year)),
).sort((a, b) => a - b);

const data = {
  labels: distinctYears,
  datasets,
};

export default function MilesCompletedMultiBarChart() {
  return <Bar options={options} data={data} />;
}
