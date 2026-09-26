import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import {
  COLORS,
  COVERAGE_FILL_OPACITY,
  type City,
} from '../../../../utils/constants';
import { formatNumber } from '../../../../utils/formatting';
import type { Legend } from '../../../../@types/map';

const NUM_BUCKETS = 5;

// Population density (per sq. mi.) breakpoints for each city, usable as
// MapLibre `step` thresholds (NUM_BUCKETS - 1 per city). These values were
// rounded from quintile calculations over each city's coverage gap data.
const POP_DENSITY_BREAKS: Record<City, number[]> = {
  'San Francisco': [16000, 24000, 32000, 45000],
  'Los Angeles': [7500, 12500, 17500, 25000],
};

// How far past `baseHex` toward black the darkest shade extends (0 = base color itself).
const DARKEN_FRACTION = 0.5;

// Generates `steps` shades of `baseHex`, light -> dark, from white to
// `baseHex` darkened by DARKEN_FRACTION. Used so bucket N (highest value)
// maps to shades[N] (darkest).
function getShades(baseHex: string, steps: number): string[] {
  if (steps < 1) {
    throw new Error('steps must be at least 1');
  }

  const base = hexToRgb(baseHex);
  const white = { r: 255, g: 255, b: 255 };
  const darkest = {
    r: lerp(base.r, 0, DARKEN_FRACTION),
    g: lerp(base.g, 0, DARKEN_FRACTION),
    b: lerp(base.b, 0, DARKEN_FRACTION),
  };

  const shades: string[] = [];
  for (let i = 0; i < steps; i++) {
    const fraction = steps === 1 ? 0 : 1 - i / (steps - 1);
    shades.push(
      rgbToHex({
        r: lerp(darkest.r, white.r, fraction),
        g: lerp(darkest.g, white.g, fraction),
        b: lerp(darkest.b, white.b, fraction),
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

export function getPopDensityCoverageLayerConfig(city: City): {
  legend: Legend;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
} {
  const breaks = POP_DENSITY_BREAKS[city];
  // shades[0] = lightest (lowest density bucket) ... shades[4] = darkest (highest density)
  const shades = getShades(COLORS.GRAY, NUM_BUCKETS);

  // Compile legend: one row per bucket, with a range label built from the
  // breakpoints. First/last buckets are open-ended.
  const labels = [
    `< ${formatNumber(breaks[0])}`,
    ...breaks
      .slice(1)
      .map(
        (upper, index) =>
          `${formatNumber(breaks[index])}–${formatNumber(upper)}`,
      ),
    `${formatNumber(breaks[breaks.length - 1])}+`,
  ];

  const legendItems = shades.map((shade, index) => ({
    // Colors are computed at runtime, so div uses an inline style rather than
    // static class. Swatches are mixed at the map's fill opacity so they match
    // what's drawn, without fading the border.
    symbol: (
      <div
        className="border-2 border-gray-light rounded h-3 w-3"
        style={{
          backgroundColor: `color-mix(in srgb, ${shade} ${COVERAGE_FILL_OPACITY * 100}%, transparent)`,
        }}
      />
    ),
    label: labels[index],
  }));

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
