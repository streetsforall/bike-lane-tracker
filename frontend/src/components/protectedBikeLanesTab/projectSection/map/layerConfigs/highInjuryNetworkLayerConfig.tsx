import type { ColorSpecification } from 'maplibre-gl';
import { COLORS } from '../../../../../utils/constants';
import type { Legend } from '../../../../../@types/map';

export function getHighInjuryNetworkLayerConfig(): {
  legend: Legend;
  lineColorSpecification: ColorSpecification;
  lineWidthSpecification: number;
  lineOpacitySpecification: number;
} {
  // Compile legend
  const legend: Legend = {
    title: 'High Injury Network',
    items: [
      {
        symbol: <div className="border-2 border-gray rounded-full h-0 w-6" />,
        label: 'Street',
      },
    ],
  };

  // Map layer style
  const lineColorSpecification: ColorSpecification = COLORS.GRAY_DARK;
  const lineWidthSpecification = 2;
  const lineOpacitySpecification = 0.5;

  return {
    legend,
    lineColorSpecification,
    lineWidthSpecification,
    lineOpacitySpecification,
  };
}
