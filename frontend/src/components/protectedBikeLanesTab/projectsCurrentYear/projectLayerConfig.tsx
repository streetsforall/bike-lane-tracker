import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../utils/constants';
import type { Legend } from '../../../@types/map';

export function getProjectLayerConfig(): {
  legend: Legend;
  lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
  lineWidthSpecification: DataDrivenPropertyValueSpecification<number>;
} {
  // Compile legend
  const statuses = [
    { borderColorClass: 'border-blue', label: 'Construction' },
    { borderColorClass: 'border-purple-dark', label: 'Planning' },
    { borderColorClass: 'border-orange', label: 'Stalled' },
    { borderColorClass: 'border-green-light', label: 'Completed' },
  ];

  const legendItems = statuses.map((status) => ({
    symbol: (
      <div
        className={`border-2 ${status.borderColorClass} rounded-full h-0 w-6`}
      />
    ),
    label: status.label,
  }));

  const legend: Legend = {
    title: `Project Status`,
    items: legendItems,
  };

  // Map layer style
  const lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      ['==', ['get', 'status'], 'construction'],
      COLORS.BLUE,
      ['==', ['get', 'status'], 'planning'],
      COLORS.PURPLE_DARK,
      ['==', ['get', 'status'], 'stalled'],
      COLORS.ORANGE,
      ['==', ['get', 'status'], 'complete'],
      COLORS.GREEN_LIGHT,
      COLORS.GRAY, // default color
    ];

  const lineWidthSpecification: DataDrivenPropertyValueSpecification<number> = [
    'case',
    ['boolean', ['feature-state', 'active'], false],
    6,
    ['==', ['get', 'status'], 'complete'],
    2,
    3,
  ];

  return { legend, lineColorSpecification, lineWidthSpecification };
}
