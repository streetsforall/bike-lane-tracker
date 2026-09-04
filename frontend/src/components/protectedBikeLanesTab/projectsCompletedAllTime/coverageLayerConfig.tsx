import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../utils/constants';
import type { Legend } from '../../../@types/map';

export function getCoverageLayerConfig(): {
  legend: Legend;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
} {
  const legend: Legend = {
    title: 'Proximity to a Protected Lane',
    items: [
      {
        symbol: (
          <div className="bg-[rgba(84,178,116,0.35)] border-2 border-green rounded h-3 w-3" />
        ),
        label: 'Within .25 mi',
      },
      {
        symbol: (
          <div className="bg-[rgba(255,28,28,0.2)] border-2 border-red rounded h-3 w-3" />
        ),
        label: 'Not within .25 mi',
      },
    ],
  };

  // Kept in sync with isFullyCovered() in utils/calculations.ts.
  const fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      [
        'all',
        ['boolean', ['get', 'covered'], false],
        ['==', ['get', 'status'], 'complete'],
      ],
      COLORS.GREEN_LIGHT,
      COLORS.RED,
    ];

  return { legend, fillColorSpecification };
}
