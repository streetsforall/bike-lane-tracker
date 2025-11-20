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
import type { MilesCompleted } from '../@types/milesComplted';

const HARDCODE_MAX_MILES = 15;
const BAR_PURLE_DARK = '#9C56B8';
const BAR_PURLE_LIGHT = '#D5B7E1';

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
        font: {
          size: 12,
          weight: 'bold',
        },
      },
    },
    y: {
      grid: {
        color: (context) => {
          // color the x-axis grid line black
          return context.tick.value === 0
            ? 'black'
            : (ChartJS.defaults.borderColor as string);
        },
      },
      ticks: {
        font: {
          size: 12,
          weight: 'bold',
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
        return isLastIndex(context.dataIndex)
          ? 'black'
          : (ChartJS.defaults.color as string);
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
      display: true,
      text: 'Miles Completed Per Year',
      color: 'black',
      align: 'start' as const,
      font: {
        size: 20,
      },
      padding: {
        top: 0,
        bottom: 24,
      },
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
      return isLastIndex(context.dataIndex) ? BAR_PURLE_DARK : BAR_PURLE_LIGHT;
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
