import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import { COLORS } from '../../../../../utils/constants';
import type { Legend } from '../../../../../@types/map';
import type { CoverageGaps } from '../../../../../@types/coverageGap';

const NUM_BUCKETS = 5;

// Generates `steps` shades of `baseHex`, light -> dark, with shades[steps-1]
// being the base color itself. Used so quantile bucket N (highest value)
// maps to shades[N] (darkest).
function getShades(baseHex: string, steps: number): string[] {
  if (steps < 1) {
    throw new Error('steps must be at least 1');
  }

  const base = hexToRgb(baseHex);
  const white = { r: 255, g: 255, b: 255 };

  const shades: string[] = [];
  for (let i = 0; i < steps; i++) {
    const fraction = steps === 1 ? 0 : 1 - i / (steps - 1);
    shades.push(
      rgbToHex({
        r: lerp(base.r, white.r, fraction),
        g: lerp(base.g, white.g, fraction),
        b: lerp(base.b, white.b, fraction),
      }),
    );
  }
  return shades;
}

// Linearly interpolates between `from` and `to` by `fraction` (0-1), rounded to the nearest int.
// The higher the fraction, the closer the result is to `to`.
function lerp(from: number, to: number, fraction: number): number {
  return Math.round(from + (to - from) * fraction);
}

// Parses a `#rrggbb` hex string into its RGB components.
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = hex.trim().replace(/^#/, '');
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  };
}

// Formats RGB components as a `#rrggbb` hex string.
function rgbToHex({ r, g, b }: { r: number; g: number; b: number }): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Splits `values` into `numBuckets` groups via linear-interpolation
// percentiles. Returns numBuckets - 1 sorted breakpoints, usable as MapLibre `step` thresholds.
function getQuantileBreaks(values: number[], numBuckets: number): number[] {
  if (numBuckets < 1) {
    throw new Error('numBuckets must be at least 1');
  }
  if (values.length === 0) {
    return new Array(Math.max(numBuckets - 1, 0)).fill(0);
  }

  const sorted = [...values].sort((a, b) => a - b);
  const breaks: number[] = [];

  for (let k = 1; k < numBuckets; k++) {
    const percentile = k / numBuckets;
    const rank = percentile * (sorted.length - 1);
    const lowerIndex = Math.floor(rank);
    const upperIndex = Math.ceil(rank);
    const fraction = rank - lowerIndex;

    const interpolated =
      sorted[lowerIndex] + (sorted[upperIndex] - sorted[lowerIndex]) * fraction;

    breaks.push(interpolated);
  }

  // `step` requires strictly ascending stops; nudge duplicates forward.
  for (let i = 1; i < breaks.length; i++) {
    if (breaks[i] <= breaks[i - 1]) {
      breaks[i] = breaks[i - 1] + Number.EPSILON * Math.max(1, breaks[i - 1]);
    }
  }

  return breaks;
}

export function getPopDensityCoverageLayerConfig(
  coverageGapsData: CoverageGaps,
): {
  legend: Legend;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
} {
  const popDensityValues = coverageGapsData.features.map(
    (feature) => feature.properties.popDensity,
  );
  const breaks = getQuantileBreaks(popDensityValues, NUM_BUCKETS);
  // shades[0] = lightest (lowest density bucket) ... shades[4] = darkest (highest density)
  const shades = getShades(COLORS.GRAY, NUM_BUCKETS);

  // Compile legend: one row per bucket, with a range label built from the
  // breakpoints. First/last buckets are open-ended.
  const legendItems = shades.map((shade, index) => {
    const lower = index === 0 ? null : breaks[index - 1];
    const upper = index === breaks.length ? null : breaks[index];

    let label: string;
    if (lower === null) {
      label = `< ${Math.round(upper!).toLocaleString()}`;
    } else if (upper === null) {
      label = `${Math.round(lower).toLocaleString()}+`;
    } else {
      label = `${Math.round(lower).toLocaleString()} - ${Math.round(upper).toLocaleString()}`;
    }

    return {
      // Colors are computed at runtime, so div uses an inline style rather than static class
      symbol: (
        <div
          className="border-2 border-gray-light rounded h-3 w-3"
          style={{ backgroundColor: shade }}
        />
      ),
      label,
    };
  });

  const legend: Legend = {
    title: 'Population Density (per sq. mi.)',
    items: legendItems,
    footerText: 'Darker = higher population density',
  };

  const fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'step',
      ['get', 'popDensity'],
      shades[0],
      breaks[0],
      shades[1],
      breaks[1],
      shades[2],
      breaks[2],
      shades[3],
      breaks[3],
      shades[4],
    ];

  return { legend, fillColorSpecification };
}
