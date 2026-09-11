import type { LngLatBoundsLike } from 'maplibre-gl';
import { getPropertyFromCss, convertRemToPixels } from './styling';

import losAngelesBikewayData from '../data/protectedBikewaysLosAngeles.json';
import sanFranciscoBikewayData from '../data/protectedBikewaysSanFrancisco.json';
import losAngelesCoverageGapsData from '../data/coverageGapsLosAngeles.json';
import sanFranciscoCoverageGapsData from '../data/coverageGapsSanFrancisco.json';
import losAngelesBoundaryData from '../data/boundaryLosAngeles.json';
import sanFranciscoBoundaryData from '../data/boundarySanFrancisco.json';
import losAngelesHighInjuryNetworkData from '../data/highInjuryNetworkLosAngeles.json';
import sanFranciscoHighInjuryNetworkData from '../data/highInjuryNetworkSanFrancisco.json';
import type { Projects } from '../@types/project';
import type { CoverageGaps } from '../@types/coverageGap';

/* App Config */

const DEFAULT_YEAR =
  Number(import.meta.env.VITE_DEFAULT_YEAR) || new Date().getFullYear();

const CHART_YEAR_RANGE_LARGE = 10; // number of years to show in single bar chart

const CHART_YEAR_RANGE_SHORT = 4; // number of years to show in multi-city bar chart

const DEFAULT_CITY = import.meta.env.VITE_DEFAULT_CITY ?? 'San Francisco';

const CITY_MAP = {
  'San Francisco': {
    id: 'san-francisco',
    name: 'San Francisco',
    clickThroughUrl: 'https://www.streetsforallsf.org',
    bikewayData: sanFranciscoBikewayData as Projects,
    coverageGapsData: sanFranciscoCoverageGapsData as CoverageGaps,
    boundaryData: sanFranciscoBoundaryData as GeoJSON.FeatureCollection,
    highInjuryNetworkData:
      sanFranciscoHighInjuryNetworkData as GeoJSON.FeatureCollection,
  },
  'Los Angeles': {
    id: 'los-angeles',
    name: 'Los Angeles',
    clickThroughUrl: 'https://www.streetsforall.org',
    bikewayData: losAngelesBikewayData as Projects,
    coverageGapsData: losAngelesCoverageGapsData as CoverageGaps,
    boundaryData: losAngelesBoundaryData as GeoJSON.FeatureCollection,
    highInjuryNetworkData:
      losAngelesHighInjuryNetworkData as GeoJSON.FeatureCollection,
  },
};

type City = keyof typeof CITY_MAP;

type MapConfig = {
  INIT_LAT: number;
  INIT_LON: number;
  INIT_ZOOM: number;
  MIN_ZOOM: number;
  MAX_BOUNDS: LngLatBoundsLike;
};

/* Chart Config */
const LINE_HEIGHT = 1;

const FONT = getPropertyFromCss('--font-sans');

const COLORS = {
  BLACK: getPropertyFromCss('--color-black'),
  PURPLE_DARK: getPropertyFromCss('--color-purple-dark'),
  PURPLE_LIGHT: getPropertyFromCss('--color-purple-light'),
  GREEN: getPropertyFromCss('--color-green'),
  GREEN_LIGHT: getPropertyFromCss('--color-green-light'),
  GREEN_DARK: getPropertyFromCss('--color-green-dark'),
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

const MAP_CONFIG: Record<City, MapConfig> = {
  'San Francisco': {
    INIT_LAT: 37.765,
    INIT_LON: -122.435,
    INIT_ZOOM: 11.3,
    MIN_ZOOM: 11.1,
    MAX_BOUNDS: [
      [-122.6926, 37.6239],
      [-122.2088, 37.8894],
    ] as LngLatBoundsLike,
  },
  'Los Angeles': {
    INIT_LAT: 34.0275,
    INIT_LON: -118.2437,
    INIT_ZOOM: 9.1,
    MIN_ZOOM: 8,
    MAX_BOUNDS: [
      [-119.2437, 33.0522],
      [-117.2437, 35.0522],
    ] as LngLatBoundsLike,
  },
};

export {
  type City,
  DEFAULT_YEAR,
  DEFAULT_CITY,
  CITY_MAP,
  LINE_HEIGHT,
  FONT,
  COLORS,
  BREAKPOINTS,
  MAP_CONFIG,
  CHART_YEAR_RANGE_LARGE,
  CHART_YEAR_RANGE_SHORT,
};
