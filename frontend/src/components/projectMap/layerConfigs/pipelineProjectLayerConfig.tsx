import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../utils/constants';
import type { Legend } from '../../../@types/map';

export function getPipelineProjectLayerConfig(): {
  legend: Legend;
  lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
  lineWidthSpecification: DataDrivenPropertyValueSpecification<number>;
} {
  // Compile legend
  const statuses = [
    {
      key: 'construction',
      borderColorClass: 'border-blue',
      label: 'Construction',
    },
    {
      key: 'planning',
      borderColorClass: 'border-purple-dark',
      label: 'Planning',
    },
    { key: 'stalled', borderColorClass: 'border-orange', label: 'Stalled' },
  ];

  const legendItems = statuses.map((status) => ({
    key: status.key,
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
      COLORS.GRAY, // default color
    ];

  const lineWidthSpecification: DataDrivenPropertyValueSpecification<number> = [
    'case',
    ['boolean', ['feature-state', 'active'], false],
    6,
    3,
  ];

  return { legend, lineColorSpecification, lineWidthSpecification };
}
