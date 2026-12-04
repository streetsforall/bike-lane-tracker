import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../utils/constants';
import type { Legend } from '../../../@types/map';

export function getGapProjectLayerConfig(): {
  legend: Legend;
  lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
  lineWidthSpecification: DataDrivenPropertyValueSpecification<number>;
} {
  const legend: Legend = {
    title: 'Critical Gap',
    items: [
      {
        symbol: (
          <div className="border-2 border-red rounded-full h-0 w-6 shadow-[0_0_6px_2px] shadow-red/60" />
        ),
        label: 'Critical Gap',
      },
    ],
  };

  // Map layer style
  const lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    COLORS.RED;

  const lineWidthSpecification: DataDrivenPropertyValueSpecification<number> = [
    'case',
    ['boolean', ['feature-state', 'active'], false],
    6,
    3,
  ];

  return { legend, lineColorSpecification, lineWidthSpecification };
}
