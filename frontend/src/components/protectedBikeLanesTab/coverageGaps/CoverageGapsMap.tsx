import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import CoverageMap from '../CoverageMap';
import { COLORS, type City } from '../../../utils/constants';
import type { CoverageGaps } from '../../../@types/coverageGap';
import 'maplibre-gl/dist/maplibre-gl.css';

function CoverageGapsMap({
  coverageGapsData,
  selectedCity,
}: {
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  const legend = {
    title: 'Legend',
    items: [
      {
        symbol: (
          <div className="bg-[rgba(84,178,116,0.35)] border-2 border-green rounded h-3 w-3" />
        ),
        label: 'Within .25 mi of a completed protected lane',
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

  return (
    <CoverageMap
      coverageGapsData={coverageGapsData}
      legend={legend}
      fillColorSpecification={fillColorSpecification}
      selectedCity={selectedCity}
    />
  );
}

export default CoverageGapsMap;
