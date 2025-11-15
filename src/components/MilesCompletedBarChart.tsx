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
import { type ChartDataset } from 'chart.js';

import { Bar } from 'react-chartjs-2';
import { milesCompletedDummyData } from '../data/milesCompleted';
import type { MilesCompleted } from '../@types/milesComplted';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend,
);

const options = {
  responsive: true,
  plugins: {
    legend: {
      position: 'top' as const,
    },
    title: {
      display: true,
      text: 'Chart.js Bar Chart',
    },
  },
};

const datasets: ChartDataset<'bar', MilesCompleted[]>[] = [
  {
    label: 'Miles',
    data: milesCompletedDummyData,
    parsing: { xAxisKey: 'year', yAxisKey: 'miles' },
  },
];

const data = {
  labels: milesCompletedDummyData.map((entry) => entry.year.toString()),
  datasets: datasets,
};

export default function MilesCompletedBarChart() {
  return <Bar options={options} data={data} />;
}
