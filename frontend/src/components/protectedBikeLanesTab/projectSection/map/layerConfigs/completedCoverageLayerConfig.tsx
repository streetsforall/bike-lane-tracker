import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../../../utils/constants';
import type { Legend } from '../../../../../@types/map';

export function getCompletedCoverageLayerConfig(): {
  legend: Legend;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
} {
  // Compile legend
  const statuses = [
    { borderColorClass: 'border-green', label: 'Complete' },
    { borderColorClass: 'border-gray-light', label: 'No Project' },
  ];

  const legendItems = statuses.map((status) => ({
    symbol: (
      <div className={`border-2 ${status.borderColorClass} rounded h-3 w-3`} />
    ),
    label: status.label,
  }));

  const legend: Legend = {
    title: 'Proximity to a Protected Lane',
    items: legendItems,
  };

  // Kept in sync with isFullyCovered() in utils/calculations.ts.
  const fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      [
        'all',
        ['boolean', ['get', 'covered'], false],
        ['==', ['get', 'status'], 'complete'],
      ],
      COLORS.GREEN,
      COLORS.GRAY_LIGHT,
    ];

  return { legend, fillColorSpecification };
}
