import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../utils/constants';
import type { Legend } from '../../../@types/map';

export function getCompletedProjectLayerConfig(): {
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
    key: 'completed',
    symbol: (
      <div
        className={`border-2 ${year.borderColorClass} rounded-full h-0 w-6`}
      />
    ),
    label: year.label,
  }));

  const legend: Legend = {
    title: 'Project Status',
    items: legendItems,
  };

  // Map layer style
  const lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    COLORS.GREEN;

  return { legend, lineColorSpecification };
}
