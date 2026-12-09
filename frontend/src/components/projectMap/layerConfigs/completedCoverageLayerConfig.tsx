import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
  FilterSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../utils/constants';

export function getCompletedCoverageLayerConfig(): {
  filter: FilterSpecification;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
} {
  // Only paints cells within 1/4 mi of a completed lane.
  // Kept in sync with isFullyCovered() in utils/calculations.ts.
  const filter: FilterSpecification = [
    'all',
    ['boolean', ['get', 'covered'], false],
    ['==', ['get', 'status'], 'complete'],
  ];

  return { filter, fillColorSpecification: COLORS.GREEN };
}
