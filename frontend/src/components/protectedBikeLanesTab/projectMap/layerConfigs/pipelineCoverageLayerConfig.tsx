import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../../utils/constants';
import type { Legend } from '../../../../@types/map';

export function getPipelineCoverageLayerConfig(): {
  legend: Legend;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
  fillOpacitySpecification: DataDrivenPropertyValueSpecification<number>;
} {
  // Compile legend
  const statuses = [
    { borderColorClass: 'border-green-light', label: 'Completed' },
    { borderColorClass: 'border-blue', label: 'Construction' },
    { borderColorClass: 'border-purple-dark', label: 'Planning' },
    { borderColorClass: 'border-orange', label: 'Stalled' },
    { borderColorClass: 'border-gray', label: 'No Project' },
  ];

  const legendItems = statuses.map((status) => ({
    symbol: (
      <div className={`border-2 ${status.borderColorClass} rounded h-3 w-3`} />
    ),
    label: status.label,
  }));

  const legend: Legend = {
    title: 'Nearest Protected Lane Status',
    items: legendItems,
    footerText: 'Within a .25 mi radius',
  };

  // Matches the status-color convention used for upcoming projects
  // (projectLayerConfig); status is null for pieces not within .25 mi
  // of any protected lane, which falls through to the default gray.
  const fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      ['==', ['get', 'status'], 'complete'],
      COLORS.GREEN,
      ['==', ['get', 'status'], 'construction'],
      COLORS.BLUE,
      ['==', ['get', 'status'], 'planning'],
      COLORS.PURPLE_DARK,
      ['==', ['get', 'status'], 'stalled'],
      COLORS.ORANGE,
      COLORS.GRAY, // not covered
    ];

  // Not-covered pieces (null status) are transparent instead of filled.
  const fillOpacitySpecification: DataDrivenPropertyValueSpecification<number> =
    ['case', ['==', ['get', 'status'], null], 0.5, 0.5];

  return { legend, fillColorSpecification, fillOpacitySpecification };
}
