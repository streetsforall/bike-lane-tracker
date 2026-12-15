import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
} from 'chart.js';
import { type ChartDataset, type ChartOptions } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import SeriesToggle from '../shared/SeriesToggle';
import { COLORS } from '../../utils/constants';

import type { LaneMilesByStatus, Status } from '../../@types/project';

ChartJS.register(CategoryScale, LinearScale, BarElement, BarController);

// Stack segments, left to right. Colors match the map's project status colors.
const SEGMENTS: { key: Status; label: string; color: string }[] = [
  { key: 'complete', label: 'Existing', color: COLORS.GREEN },
  { key: 'construction', label: 'In Construction', color: COLORS.BLUE },
  { key: 'planning', label: 'Planned', color: COLORS.PURPLE_DARK },
  { key: 'stalled', label: 'Stalled', color: COLORS.ORANGE },
  { key: 'gap', label: 'Critical Gaps', color: COLORS.RED },
];

// Gaps start hidden: they're proposed, not part of the city's own projects
const DEFAULT_VISIBLE_STATUSES = SEGMENTS.map((segment) => segment.key).filter(
  (key) => key !== 'gap',
);

function MilesByStatusStackedBar({
  laneMilesByStatus,
}: {
  laneMilesByStatus: LaneMilesByStatus;
}) {
  const [visibleStatuses, setVisibleStatuses] = useState<Set<Status>>(
    () => new Set(DEFAULT_VISIBLE_STATUSES),
  );

  const visibleSegments = SEGMENTS.filter(
    (segment) =>
      visibleStatuses.has(segment.key) && laneMilesByStatus[segment.key] > 0,
  );

  function sumMiles(segments: typeof SEGMENTS) {
    return segments.reduce(
      (total, segment) => total + laneMilesByStatus[segment.key],
      0,
    );
  }

  function formatMiles(segment: (typeof SEGMENTS)[number]) {
    return `${laneMilesByStatus[segment.key].toFixed(1)} mi`;
  }

  const datasets: ChartDataset<'bar', number[]>[] = visibleSegments.map(
    (segment) => ({
      label: segment.label,
      data: [laneMilesByStatus[segment.key]],
      backgroundColor: segment.color,
      borderRadius: 4,
      borderSkipped: false,
      borderColor: COLORS.WHITE,
      borderWidth: { left: 1, right: 1 },
      // fill the full height of the canvas
      barPercentage: 1,
      categoryPercentage: 1,
    }),
  );

  const data = {
    labels: ['Lane miles'],
    datasets: datasets,
  };

  const options: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    events: [], // disable interactions
    scales: {
      x: {
        stacked: true,
        display: false,
        // always every status's miles, so hiding a segment shortens the bar
        // instead of stretching the others
        max: sumMiles(SEGMENTS),
      },
      y: {
        stacked: true,
        display: false,
      },
    },
    plugins: {
      // segments can be too narrow to label, so the toggles show their miles
      datalabels: {
        display: false,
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
      <SeriesToggle
        label="Show lane miles by status"
        options={SEGMENTS.map((segment) => ({
          ...segment,
          value: formatMiles(segment),
        }))}
        visibleKeys={visibleStatuses}
        onChange={setVisibleStatuses}
      />
      <p className="text-gray-dark">
        <span className="font-bold text-lg sm:text-xl">
          {sumMiles(visibleSegments).toFixed(1)}
        </span>{' '}
        lane miles
      </p>
      <div className="h-7">
        <Bar
          options={options}
          data={data}
          aria-label={`Stacked bar of lane miles by status. ${visibleSegments
            .map((segment) => `${segment.label}: ${formatMiles(segment)}`)
            .join(', ')}`}
        />
      </div>
    </div>
  );
}

export default MilesByStatusStackedBar;
