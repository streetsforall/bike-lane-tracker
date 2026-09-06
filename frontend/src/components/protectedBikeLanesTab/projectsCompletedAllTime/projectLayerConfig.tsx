import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../utils/constants';
import type { Legend } from '../../../@types/map';

export function getProjectLayerConfig(): {
  legend: Legend;
  lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
} {
  // Compile legend
  const years = [
    {
      borderColorClass: 'border-green-light',
      label: `Completed`,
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
    COLORS.GREEN_LIGHT;

  return { legend, lineColorSpecification };
}
