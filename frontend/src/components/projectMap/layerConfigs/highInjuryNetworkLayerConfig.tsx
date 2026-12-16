import type { ColorSpecification } from 'maplibre-gl';
import { COLORS } from '../../../utils/constants';
import type { Legend } from '../../../@types/map';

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
        // mirrors the map line: 60%-opacity red, ~1.5px wide
        symbol: <div className="border border-red/60 rounded-full h-0 w-6" />,
        label: 'Street',
      },
    ],
  };

  // Map layer style
  const lineColorSpecification: ColorSpecification = COLORS.RED;
  const lineWidthSpecification = 1.5;
  const lineOpacitySpecification = 0.6;

  return {
    legend,
    lineColorSpecification,
    lineWidthSpecification,
    lineOpacitySpecification,
  };
}
