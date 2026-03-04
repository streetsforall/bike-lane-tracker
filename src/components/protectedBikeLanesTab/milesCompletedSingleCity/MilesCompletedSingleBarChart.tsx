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

import completedProjectsGeoFiltered from '../../../data/completedProjectsGeoFiltered.json'; // TODO: do we want to declare geojson
import type { RawProjects, RawProjectSum } from '../../../@types/rawProject';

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

function MilesCompletedSingleBarChart() {
  const completedProjects = completedProjectsGeoFiltered as RawProjects;

  const completedProjectsGroupedByYear = completedProjects.features.reduce(
    (acc: Record<number, number>, project) => {
      const year = project.properties.completion_year;
      const length = project.properties.length;

      if (!acc[year]) {
        acc[year] = 0;
      }
      acc[year] += length;

      return acc;
    },
    {},
  );

  const sumData: RawProjectSum[] = Object.entries(
    completedProjectsGroupedByYear,
  )
    .map(([year, length]) => ({
      year: parseInt(year),
      length,
    }))
    .sort((a, b) => a.year - b.year);

  const isLastIndex = (index: number) => index === sumData.length - 1;

  const datasets: ChartDataset<'bar', RawProjectSum[]>[] = [
    {
      label: 'Miles',
      data: sumData,
      parsing: { xAxisKey: 'year', yAxisKey: 'length' },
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
    labels: sumData.map((entry) => entry.year.toString()),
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
          return value['length'].toFixed(1) + ' mi';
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
