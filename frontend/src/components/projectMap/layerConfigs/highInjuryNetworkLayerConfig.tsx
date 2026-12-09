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
        // mirrors how the map line reads: overlapping 25%-opacity red segments
        // render closer to 60% red, at ~1.5px wide
        symbol: <div className="border border-red/60 rounded-full h-0 w-6" />,
        label: 'Street',
      },
    ],
  };

  // Map layer style
  const lineColorSpecification: ColorSpecification = COLORS.RED;
  const lineWidthSpecification = 1.5;
  const lineOpacitySpecification = 0.25;

  return {
    legend,
    lineColorSpecification,
    lineWidthSpecification,
    lineOpacitySpecification,
  };
}
