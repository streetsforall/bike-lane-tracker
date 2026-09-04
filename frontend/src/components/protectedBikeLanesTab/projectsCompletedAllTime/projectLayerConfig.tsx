import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import {
  CHART_YEAR_RANGE,
  DEFAULT_YEAR,
  COLORS,
} from '../../../utils/constants';
import type { Legend } from '../../../@types/map';

export function getProjectLayerConfig(): {
  legend: Legend;
  lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
} {
  const RECENT_START_YEAR = DEFAULT_YEAR - CHART_YEAR_RANGE + 1;

  // Compile legend
  const years = [
    {
      borderColorClass: 'border-green-light',
      label: `${DEFAULT_YEAR - CHART_YEAR_RANGE} and earlier`,
    },
    {
      borderColorClass: 'border-green-dark',
      label: `${RECENT_START_YEAR} to date`,
    },
  ];

  const legendItems = years.map((year) => ({
    symbol: (
      <div
        className={`border-2 ${year.borderColorClass} rounded-full h-0 w-6`}
      />
    ),
    label: year.label,
  }));

  const legend: Legend = {
    title: 'Year Completed',
    items: legendItems,
  };

  // Map layer style
  const lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      [
        'all',
        ['!=', ['get', 'completionYear'], null],
        ['>=', ['get', 'completionYear'], RECENT_START_YEAR],
      ],
      COLORS.GREEN_DARK,
      COLORS.GREEN_LIGHT,
    ];

  return { legend, lineColorSpecification };
}
