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

// data
import { milesCompletedDummyData } from '../data/milesCompleted';
import type { MilesCompleted } from '../@types/milesCompleted';
import type { SingleCityConfig } from '../@types/cityConfig';

// utils
import { getPropertyFromCss } from '../utils/styling';

// variables from css
const PURLE_DARK = getPropertyFromCss('--color-purple-dark');
const PURLE_LIGHT = getPropertyFromCss('--color-purple-light');
const BLACK = getPropertyFromCss('--color-black');
const DEFAULT_BORDER_COLOR = getPropertyFromCss('--color-gray-light');
const DEFAULT_FONT_COLOR = getPropertyFromCss('--color-gray-dark');
const FONT_TYPE = getPropertyFromCss('--font-sans');

// chart config constants
const HARDCODE_MAX_MILES = 15;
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

export default function MilesCompletedSingleBarChart({
  city,
}: SingleCityConfig) {
  const sortedAndFilteredData = milesCompletedDummyData
    .filter((entry) => entry.city === city)
    .sort((a, b) => a.year - b.year);

  const isLastIndex = (index: number) =>
    index === sortedAndFilteredData.length - 1;

  const datasets: ChartDataset<'bar', MilesCompleted[]>[] = [
    {
      label: 'Miles',
      data: sortedAndFilteredData,
      parsing: { xAxisKey: 'year', yAxisKey: 'miles' },
      backgroundColor: function (context) {
        return isLastIndex(context.dataIndex) ? PURLE_DARK : PURLE_LIGHT;
      },
      borderRadius: 8,
      borderWidth: 0,
    },
  ];

  const data = {
    labels: sortedAndFilteredData.map((entry) => entry.year.toString()),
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

  return (
    <div className="h-64">
      <Bar options={options} data={data} />
    </div>
  );
}
