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
import {
  BAR_CHART_YEAR_RANGE,
  BREAKPOINTS,
  COLORS,
  FONT,
  LINE_HEIGHT,
  DEFAULT_YEAR,
} from '../../../utils/constants';
import { getRoundedScaleMaxMiles } from '../../../utils/styling';

import type {
  MilesCompleted,
  MilesCompletedMetric,
} from '../../../@types/milesCompleted';

const CITY_COLORS = [
  COLORS.PURPLE_DARK,
  COLORS.GREEN,
  COLORS.BLUE,
  COLORS.ORANGE,
];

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
ChartJS.defaults.font.family = FONT;
ChartJS.defaults.font.lineHeight = LINE_HEIGHT;

function formatMetricValue(
  value: number,
  selectedMetric: MilesCompletedMetric,
): string {
  if (selectedMetric === 'lane_miles') {
    return `${value.toFixed(1)} mi`;
  }

  return `${value.toFixed(2)} mi`;
}

function getMetricScaleIncrement(selectedMetric: MilesCompletedMetric): number {
  return selectedMetric === 'lane_miles' ? 10 : 0.5;
}

function getMetricScalePadding(selectedMetric: MilesCompletedMetric): number {
  return selectedMetric === 'lane_miles' ? 5 : 0.25;
}

function getMetricTickLabel(
  value: number,
  selectedMetric: MilesCompletedMetric,
): string {
  if (selectedMetric === 'lane_miles') {
    return `${value} mi`;
  }

  return `${value.toFixed(1)} mi`;
}

function MilesCompletedMultiBarChart({
  selectedMetric,
  milesCompletedTotals,
}: {
  selectedMetric: MilesCompletedMetric;
  milesCompletedTotals: MilesCompleted[];
}) {
  const maxYear = DEFAULT_YEAR;
  const windowStartYear = maxYear - BAR_CHART_YEAR_RANGE + 1;

  const filteredData = milesCompletedTotals
    .filter(
      (entry) =>
        entry.completion_year >= windowStartYear &&
        entry.completion_year <= maxYear,
    )
    .sort((a, b) => a.completion_year - b.completion_year);

  const cityNames = Array.from(
    new Set(filteredData.map((entry) => entry.city)),
  ).sort();
  const cityColorMap = cityNames.reduce<Record<string, string>>(
    (acc, city, index) => {
      acc[city] = CITY_COLORS[index % CITY_COLORS.length];
      return acc;
    },
    {},
  );

  const years = Array.from(
    new Set(filteredData.map((entry) => entry.completion_year)),
  ).sort((a, b) => a - b);

  const scaleMaxMiles = getRoundedScaleMaxMiles(
    Math.max(...filteredData.map((entry) => entry[selectedMetric]), 0),
    getMetricScaleIncrement(selectedMetric),
    getMetricScalePadding(selectedMetric),
  );

  const datasets: ChartDataset<'bar', number[]>[] = cityNames.map((city) => ({
    label: city,
    data: years.map((year) => {
      const row = filteredData.find(
        (entry) => entry.city === city && entry.completion_year === year,
      );
      return row?.[selectedMetric] ?? 0;
    }),
    backgroundColor: cityColorMap[city],
    borderRadius: 8,
    borderWidth: 0,
  }));

  const data = {
    labels: years,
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
          stepSize: getMetricScaleIncrement(selectedMetric),
          callback: function (value) {
            return getMetricTickLabel(Number(value), selectedMetric);
          },
        },
        max: scaleMaxMiles,
      },
    },
    plugins: {
      datalabels: {
        align: 'end',
        anchor: 'end',
        color: COLORS.BLACK,
        formatter: (value: number) => formatMetricValue(value, selectedMetric),
        font: () => {
          // rendering options based on window size (only fires when chart renders / resizes)
          return {
            size:
              window.innerWidth < BREAKPOINTS.SM
                ? 10
                : window.innerWidth < BREAKPOINTS.MD
                  ? 12
                  : 14,
            weight: 'bold',
          };
        },
        rotation: () => {
          // rendering options based on window size (only fires when chart renders / resizes)
          return window.innerWidth < BREAKPOINTS.SM ? 315 : 0;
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

  return (
    <div>
      {/* custom legend to match specs. Chart.js has limited padding options for legendItems */}
      <div className="flex items-center gap-4 mb-6" aria-hidden>
        {Object.entries(cityColorMap).map(([city, color]) => (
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
        <Bar key={selectedMetric} options={options} data={data} />
      </div>
    </div>
  );
}

export default MilesCompletedMultiBarChart;
