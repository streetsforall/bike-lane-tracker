import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
  FilterSpecification,
} from 'maplibre-gl';
import { COLORS, PIPELINE_STATUSES } from '../../../utils/constants';

export function getPipelineCoverageLayerConfig(): {
  filter: FilterSpecification;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
} {
  // Only paints cells tagged with a pipeline status, i.e. with no completed
  // lane within a quarter mile, so this layer and the Completed coverage layer
  // never overlap.
  const filter: FilterSpecification = [
    'in',
    ['get', 'status'],
    ['literal', PIPELINE_STATUSES],
  ];

  // Matches the status-color convention used for upcoming projects
  const fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'match',
      ['get', 'status'],
      'construction',
      COLORS.BLUE,
      'planning',
      COLORS.PURPLE_DARK,
      'stalled',
      COLORS.ORANGE,
      COLORS.GRAY_LIGHT, // unreachable given the filter
    ];

  return { filter, fillColorSpecification };
}
