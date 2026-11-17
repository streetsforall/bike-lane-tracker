import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../utils/constants';
import type { CoverageLayerConfig, Legend } from '../../../@types/map';

// Which network a connectivity view scores: the built network, the pipeline
// network (once every construction, planning and stalled project is complete),
// or the pipeline network with every critical gap closed too.
type ConnectivityScenario = 'built' | 'planned' | 'gapsClosed';

// Feature property each scenario's tract score is joined onto (see ProjectMap)
const CONNECTIVITY_PROPERTY: Record<ConnectivityScenario, string> = {
  built: 'connectivityBuilt',
  planned: 'connectivityPlanned',
  gapsClosed: 'connectivityGapsClosed',
};

// Color stops for connectivity (share of a tract's 0.5-5 mi trips the network
// connects): warm gray through light purple and blue to dark green. Tracts past
// the last stop get its color. Shared by every city and scenario so all
// connectivity views can be compared directly. Stops are evenly spaced so the
// key's tick labels line up with the gradient, and step down in lightness
// (OKLab L 0.94, 0.82, 0.71, 0.43) so the scale still reads without hue.
const CONNECTIVITY_STOPS: [number, string][] = [
  [0, '#eee9e5'],
  [0.25, COLORS.PURPLE_LIGHT],
  [0.5, COLORS.BLUE],
  [0.75, COLORS.GREEN_DARK],
];

// Stronger than the other coverage views' fill so the scale's steps stand out
const CONNECTIVITY_FILL_OPACITY = 0.6;

const formatPercent = (value: number) => `${+(value * 100).toFixed(1)}%`;

// Mixes a color at the layer's fill opacity so the key matches what's drawn
const atFillOpacity = (color: string) =>
  `color-mix(in srgb, ${color} ${CONNECTIVITY_FILL_OPACITY * 100}%, transparent)`;

export function getConnectivityCoverageLayerConfig(
  scenario: ConnectivityScenario,
): CoverageLayerConfig {
  // A single gradient bar with tick labels, in place of per-bucket swatches
  const gradientKey = (
    <div className="flex w-40 flex-col gap-1">
      <div
        className="h-3 w-full rounded border-2 border-gray-light"
        style={{
          background: `linear-gradient(to right, ${CONNECTIVITY_STOPS.map(([, color]) => atFillOpacity(color)).join(', ')})`,
        }}
      />
      <div className="flex justify-between text-xs text-gray">
        {CONNECTIVITY_STOPS.map(([value], index) => (
          <span key={value}>
            {formatPercent(value)}
            {index === CONNECTIVITY_STOPS.length - 1 && '+'}
          </span>
        ))}
      </div>
    </div>
  );

  const legend: Legend = {
    title:
      scenario === 'built'
        ? 'Connectivity on Built Network'
        : scenario === 'planned'
          ? 'Connectivity on Pipeline Network'
          : 'Connectivity with Critical Gaps Closed',
    items: [{ symbol: gradientKey, label: '' }],
    footerText: 'Share of 0.5–5 mi trips safely possible from each tract',
  };

  // Pieces without a score (tracts with no residents) are left transparent
  const property = CONNECTIVITY_PROPERTY[scenario];
  const fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      ['!', ['has', property]],
      'rgba(0, 0, 0, 0)',
      [
        'interpolate',
        ['linear'],
        ['get', property],
        ...CONNECTIVITY_STOPS.flat(),
      ],
    ];

  return {
    legend,
    fillColorSpecification,
    fillOpacity: CONNECTIVITY_FILL_OPACITY,
  };
}
