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
  COLORS,
  FONT,
  LINE_HEIGHT,
  SCALE_MAX_MILES,
} from '../../../utils/constants';

// data
import { milesCompletedDummyData } from '../../../data/milesCompleted';
import type { MilesCompleted } from '../../../@types/milesCompleted';

// props
import type { SingleCityConfig } from '../../../@types/cityConfig';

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

function MilesCompletedSingleBarChart({ city }: SingleCityConfig) {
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
        return isLastIndex(context.dataIndex)
          ? COLORS.PURPLE_DARK
          : COLORS.PURPLE_LIGHT;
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
        max: SCALE_MAX_MILES,
      },
    },
    plugins: {
      datalabels: {
        align: 'end',
        anchor: 'end',
        color: function (context) {
          return isLastIndex(context.dataIndex)
            ? COLORS.BLACK
            : COLORS.GRAY_DARK;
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

export default MilesCompletedSingleBarChart;
