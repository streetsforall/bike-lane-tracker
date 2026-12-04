import { useState } from 'react';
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
  BREAKPOINTS,
  CHART_YEAR_RANGE_LONG,
  DEFAULT_YEAR,
  COLORS,
  FONT,
  LINE_HEIGHT,
} from '../../utils/constants';
import { getRoundedScaleMaxMiles } from '../../utils/styling';

import type { CompletionType, LaneMilesByYear } from '../../@types/project';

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

// Stack segments, bottom to top
const SEGMENTS: {
  type: CompletionType;
  label: string;
  milesKey: 'newLaneMiles' | 'upgradeLaneMiles';
  color: string;
}[] = [
  { type: 'new', label: 'New', milesKey: 'newLaneMiles', color: COLORS.GREEN },
  {
    type: 'upgrade',
    label: 'Upgraded',
    milesKey: 'upgradeLaneMiles',
    color: COLORS.BLUE,
  },
];

const TOP_RADIUS = { topLeft: 8, topRight: 8, bottomLeft: 0, bottomRight: 0 };

function isLastIndex(index: number, array: LaneMilesByYear[]) {
  return index === array.length - 1;
}

function MilesCompletedSingleBarChart({
  completedMilesByYear,
}: {
  completedMilesByYear: LaneMilesByYear[];
}) {
  const [visibleTypes, setVisibleTypes] = useState<Set<CompletionType>>(
    () => new Set(SEGMENTS.map((segment) => segment.type)),
  );

  function toggleType(type: CompletionType) {
    setVisibleTypes((current) => {
      const next = new Set(current);
      if (next.has(type)) {
        // keep at least one segment visible so the chart is never empty
        if (next.size > 1) next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  }

  const visibleSegments = SEGMENTS.filter((segment) =>
    visibleTypes.has(segment.type),
  );

  const maxYear = DEFAULT_YEAR;
  const windowStartYear = maxYear - CHART_YEAR_RANGE_LONG + 1;

  const filteredMilesByYear = completedMilesByYear
    .filter(
      (entry) =>
        entry.completionYear >= windowStartYear &&
        entry.completionYear <= maxYear,
    )
    .sort((a, b) => a.completionYear - b.completionYear);

  // total of the visible segments, used for the bar label and y-axis scale
  function visibleMiles(entry: LaneMilesByYear) {
    return visibleSegments.reduce(
      (total, segment) => total + entry[segment.milesKey],
      0,
    );
  }

  const maxMiles = Math.max(...filteredMilesByYear.map(visibleMiles), 0);
  // leave headroom above the tallest bar so its annotation isn't cut off
  const scaleMaxMiles = getRoundedScaleMaxMiles(maxMiles, 5, maxMiles * 0.15);

  const datasets: ChartDataset<'bar', LaneMilesByYear[]>[] =
    visibleSegments.map((segment, segmentIndex) => {
      const segmentsAbove = visibleSegments.slice(segmentIndex + 1);
      // the top of the stack is this segment unless one above it has miles that year
      const isStackTop = (entry: LaneMilesByYear | undefined) =>
        !!entry && segmentsAbove.every((above) => entry[above.milesKey] <= 0);

      return {
        label: segment.label,
        data: filteredMilesByYear,
        parsing: { xAxisKey: 'completionYear', yAxisKey: segment.milesKey },
        backgroundColor: segment.color,
        borderRadius: (context) =>
          isStackTop(filteredMilesByYear[context.dataIndex]) ? TOP_RADIUS : 0,
        borderSkipped: false,
        borderColor: COLORS.WHITE,
        borderWidth: 1,
        // label the stack total once, above the topmost visible segment
        datalabels: { display: segmentIndex === visibleSegments.length - 1 },
      };
    });

  const data = {
    labels: filteredMilesByYear.map((entry) => entry.completionYear.toString()),
    datasets: datasets,
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    events: [], // disable interactions
    layout: {
      // room for the rotated small-screen labels above the tallest bar and
      // right of the last bar (only fires when chart renders / resizes)
      padding: () =>
        window.innerWidth < BREAKPOINTS.SM ? { top: 20, right: 16 } : 0,
    },
    scales: {
      x: {
        stacked: true,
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
        stacked: true,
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
        formatter: function (value: LaneMilesByYear) {
          return visibleMiles(value).toFixed(1) + ' mi';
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
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label="Show miles by type"
        className="flex w-max overflow-hidden rounded-lg border border-gray-9 bg-white text-xs sm:text-sm"
      >
        {SEGMENTS.map((segment) => {
          const isActive = visibleTypes.has(segment.type);
          return (
            <button
              key={segment.type}
              type="button"
              aria-pressed={isActive}
              onClick={() => toggleType(segment.type)}
              // matches the map's LayerToggle buttons, plus a color swatch
              className={`flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap px-2 py-2 leading-tight not-first:border-l not-first:border-gray-9 ${
                isActive ? 'bg-gray-light text-gray-dark' : 'text-gray'
              }`}
            >
              <span
                aria-hidden="true"
                className="size-3 rounded-sm"
                style={{
                  backgroundColor: isActive ? segment.color : COLORS.GRAY_LIGHT,
                }}
              />
              {segment.label}
            </button>
          );
        })}
      </div>
      <div className="h-64">
        <Bar options={options} data={data} />
      </div>
    </div>
  );
}

export default MilesCompletedSingleBarChart;
