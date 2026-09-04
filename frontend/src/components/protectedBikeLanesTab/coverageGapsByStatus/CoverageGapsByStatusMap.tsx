import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import CoverageMap from '../CoverageMap';
import { COLORS, type City } from '../../../utils/constants';
import type { CoverageGaps } from '../../../@types/coverageGap';
import 'maplibre-gl/dist/maplibre-gl.css';

function CoverageGapsByStatusMap({
  coverageGapsData,
  selectedCity,
}: {
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  // Compile legend
  const statuses = [
    { borderColorClass: 'border-blue', label: 'Construction' },
    { borderColorClass: 'border-purple-dark', label: 'Planning' },
    { borderColorClass: 'border-orange', label: 'Stalled' },
    { borderColorClass: 'border-green-light', label: 'Completed' },
    { borderColorClass: 'border-gray', label: 'Not Covered' },
  ];

  const legendItems = statuses.map((status) => ({
    symbol: (
      <div className={`border-2 ${status.borderColorClass} rounded h-3 w-3`} />
    ),
    label: status.label,
  }));

  const legend = {
    title: 'Nearest Protected Lane Status',
    items: legendItems,
    footerText: 'Within a .25 mi radius',
  };

  // Matches the status-color convention used for upcoming projects
  // (ProjectMapCurrentYear); status is null for pieces not within .25 mi
  // of any protected lane, which falls through to the default gray.
  const fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      ['==', ['get', 'status'], 'construction'],
      COLORS.BLUE,
      ['==', ['get', 'status'], 'planning'],
      COLORS.PURPLE_DARK,
      ['==', ['get', 'status'], 'stalled'],
      COLORS.ORANGE,
      ['==', ['get', 'status'], 'complete'],
      COLORS.GREEN_LIGHT,
      COLORS.GRAY, // not covered
    ];

  // Not-covered pieces (null status) are transparent instead of filled.
  const fillOpacitySpecification: DataDrivenPropertyValueSpecification<number> =
    ['case', ['==', ['get', 'status'], null], 0.2, 0.5];

  return (
    <CoverageMap
      coverageGapsData={coverageGapsData}
      legend={legend}
      fillColorSpecification={fillColorSpecification}
      fillOpacitySpecification={fillOpacitySpecification}
      selectedCity={selectedCity}
    />
  );
}

export default CoverageGapsByStatusMap;
