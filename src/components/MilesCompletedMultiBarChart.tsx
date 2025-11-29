import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Title,
  Tooltip,
} from 'chart.js';
import { type ChartDataset, type ChartOptions } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Bar } from 'react-chartjs-2';

// data
import { milesCompletedDummyData } from '../data/milesCompleted';
import type { MilesCompleted } from '../@types/milesCompleted';

// utils
import { getPropertyFromCss, convertRemToPixels } from '../utils/styling';

// variables from css
const PURLE_DARK = getPropertyFromCss('--color-purple-dark');
const GREEN = getPropertyFromCss('--color-green');
const BLUE = getPropertyFromCss('--color-blue');
const BLACK = getPropertyFromCss('--color-black');
const DEFAULT_BORDER_COLOR = getPropertyFromCss('--color-gray-light');
const FONT_TYPE = getPropertyFromCss('--font-sans');

// chart config constants
const CHART_MIN_YEAR = 2023;
const CHART_MAX_MILES = 15;
const LINE_HEIGHT = 1;
const WINDOW_SIZE_SMALL = convertRemToPixels(
  Number(getPropertyFromCss('--breakpoint-sm').trim().replace('rem', '')),
);
const WINDOW_SIZE_MEDIUM = convertRemToPixels(
  Number(getPropertyFromCss('--breakpoint-md').trim().replace('rem', '')),
);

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
  ChartDataLabels,
);

// set chart font globally
ChartJS.defaults.font.family = FONT_TYPE;
ChartJS.defaults.font.lineHeight = LINE_HEIGHT;

const filteredData = milesCompletedDummyData
  .filter((entry) => entry.year >= CHART_MIN_YEAR)
  .sort((a, b) => a.year - b.year);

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

const data = {
  labels: Array.from(new Set(filteredData.map((entry) => entry.year))).sort(
    (a, b) => a - b,
  ),
  datasets,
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
      max: CHART_MAX_MILES,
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
      font: () => {
        // rendering options based on window size (only fires when chart renders / resizes)
        return {
          size:
            innerWidth < WINDOW_SIZE_SMALL
              ? 10
              : innerWidth < WINDOW_SIZE_MEDIUM
                ? 14
                : 16,
          weight: 'bold',
        };
      },
      rotation: () => {
        // rendering options based on window size (only fires when chart renders / resizes)
        return window.innerWidth < WINDOW_SIZE_SMALL ? 315 : 0;
      },
    },
    legend: {
      display: false,
    },
    title: {
      display: false,
    },
    tooltip: {
      enabled: false,
    },
  },
};

export default function MilesCompletedMultiBarChart() {
  return (
    <div>
      {/* custom legend to match specs. Chart.js has limited padding options for legendItems */}
      <div className="flex items-center gap-4 mb-6" aria-hidden>
        {Object.entries(CITY_COLOR_MAP).map(([city, color]) => (
          <div key={city} className="flex items-center gap-2">
            <div
              className="rounded-sm w-5 h-5 inline-block"
              style={{ backgroundColor: String(color).trim() }}
            />
            <span className="font-bold text-xs">{city}</span>
          </div>
        ))}
      </div>

      <div className="h-64">
        <Bar options={options} data={data} />
      </div>
    </div>
  );
}
