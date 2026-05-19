import type { LngLatBoundsLike } from 'maplibre-gl';
import { getPropertyFromCss, convertRemToPixels } from './styling';

/* App Config */

const DEFAULT_YEAR =
  Number(import.meta.env.VITE_DEFAULT_YEAR) || new Date().getFullYear();

const DEFAULT_CITY = import.meta.env.VITE_DEFAULT_CITY ?? 'San Francisco';

const CITY_MAP = {
  'San Francisco': {
    id: 'san-francisco',
    name: 'San Francisco',
    clickThroughUrl: 'https://www.streetsforallsf.org',
  },
  'Los Angeles': {
    id: 'los-angeles',
    name: 'Los Angeles',
    clickThroughUrl: 'https://www.streetsforall.org',
  },
};

type City = keyof typeof CITY_MAP;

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
  GRAY: getPropertyFromCss('--color-gray'),
  GRAY_9: getPropertyFromCss('--color-gray-9'),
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

const MAP_CONFIG = {
  INIT_LAT: 37.765,
  INIT_LON: -122.435,
  INIT_ZOOM: 11.3,
  MIN_ZOOM: 11,
  MAX_BOUNDS: [
    [-122.6926, 37.6239],
    [-122.2088, 37.8894],
  ] as LngLatBoundsLike,
};

export {
  type City,
  DEFAULT_YEAR,
  DEFAULT_CITY,
  CITY_MAP,
  LINE_HEIGHT,
  SCALE_MAX_MILES,
  FONT,
  COLORS,
  BREAKPOINTS,
  MAP_CONFIG,
};
