import type { LngLatBoundsLike } from 'maplibre-gl';
import { getPropertyFromCss, convertRemToPixels } from './styling';

/* App Config */
const DEFAULT_CITY = 'San Francisco';

/* Chart Config */
const LINE_HEIGHT = 1;

const SCALE_MAX_MILES = 15;

const FONT = getPropertyFromCss('--font-sans');

const COLORS = {
  BLACK: getPropertyFromCss('--color-black'),
  PURPLE_DARK: getPropertyFromCss('--color-purple-dark'),
  PURPLE_LIGHT: getPropertyFromCss('--color-purple-light'),
  GREEN: getPropertyFromCss('--color-green'),
  BLUE: getPropertyFromCss('--color-blue'),
  GRAY_LIGHT: getPropertyFromCss('--color-gray-light'),
  GRAY_DARK: getPropertyFromCss('--color-gray-dark'),
  ORANGE: getPropertyFromCss('--color-orange'),
  RED: getPropertyFromCss('--color-red'),
};

const BREAKPOINTS = {
  SM: convertRemToPixels(
    Number(getPropertyFromCss('--breakpoint-sm').trim().replace('rem', '')),
  ),
  MD: convertRemToPixels(
    Number(getPropertyFromCss('--breakpoint-md').trim().replace('rem', '')),
  ),
};

/* Maps */

const INIT_LAT = 37.765;
const INIT_LON = -122.435;
const INIT_ZOOM = 11.8;

const MAX_BOUNDS: LngLatBoundsLike = [
  [-122.6926, 37.6239],
  [-122.2088, 37.8894],
];

export {
  DEFAULT_CITY,
  LINE_HEIGHT,
  SCALE_MAX_MILES,
  FONT,
  COLORS,
  BREAKPOINTS,
  INIT_LAT,
  INIT_LON,
  INIT_ZOOM,
  MAX_BOUNDS,
};
