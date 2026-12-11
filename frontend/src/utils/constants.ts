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
import losAngelesConnectivityData from '../data/networkConnectivityLosAngeles.json';
import sanFranciscoConnectivityData from '../data/networkConnectivitySanFrancisco.json';
import losAngelesConnectivityTractsData from '../data/networkConnectivityTractsLosAngeles.json';
import sanFranciscoConnectivityTractsData from '../data/networkConnectivityTractsSanFrancisco.json';
import type { Projects, Status } from '../@types/project';
import type { CoverageGaps } from '../@types/coverageGap';
import type {
  NetworkConnectivityStats,
  NetworkConnectivityTract,
} from '../@types/networkConnectivity';

/* App Config */

const DEFAULT_YEAR =
  Number(import.meta.env.VITE_DEFAULT_YEAR) || new Date().getFullYear();

const CHART_YEAR_RANGE_LONG = 11; // number of years to show in single bar chart

const CHART_YEAR_RANGE_SHORT = 4; // number of years to show in multi-city bar chart

// Statuses of projects that are in progress: not yet complete, and not a critical gap
const PIPELINE_STATUSES: Status[] = ['construction', 'planning', 'stalled'];

const CITY_MAP = {
  'San Francisco': {
    id: 'san-francisco',
    name: 'San Francisco',
    route: '/sf',
    clickThroughUrl: 'https://www.streetsforallsf.org',
    totalLaneMiles: 2142,
    bikewayData: sanFranciscoBikewayData as Projects,
    coverageGapsData: sanFranciscoCoverageGapsData as CoverageGaps,
    connectivityData:
      sanFranciscoConnectivityData as NetworkConnectivityStats[],
    connectivityTractsData:
      sanFranciscoConnectivityTractsData as NetworkConnectivityTract[],
    boundaryData: sanFranciscoBoundaryData as GeoJSON.FeatureCollection,
    highInjuryNetworkData:
      sanFranciscoHighInjuryNetworkData as GeoJSON.FeatureCollection,
  },
  'Los Angeles': {
    id: 'los-angeles',
    name: 'Los Angeles',
    route: '/la',
    clickThroughUrl: 'https://www.streetsforall.org',
    totalLaneMiles: 28000,
    bikewayData: losAngelesBikewayData as Projects,
    coverageGapsData: losAngelesCoverageGapsData as CoverageGaps,
    connectivityData: losAngelesConnectivityData as NetworkConnectivityStats[],
    connectivityTractsData:
      losAngelesConnectivityTractsData as NetworkConnectivityTract[],
    boundaryData: losAngelesBoundaryData as GeoJSON.FeatureCollection,
    highInjuryNetworkData:
      losAngelesHighInjuryNetworkData as GeoJSON.FeatureCollection,
  },
  // 'San Francisco': {
  //   id: 'san-francisco',
  //   name: 'San Francisco',
  //   route: '/sf',
  //   clickThroughUrl: 'https://www.streetsforallsf.org',
  //   bikewayData: sanFranciscoBikewayData as Projects,
  //   coverageGapsData: sanFranciscoCoverageGapsData as CoverageGaps,
  //   boundaryData: sanFranciscoBoundaryData as GeoJSON.FeatureCollection,
  //   highInjuryNetworkData:
  //     sanFranciscoHighInjuryNetworkData as GeoJSON.FeatureCollection,
  // },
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
  WHITE: getPropertyFromCss('--color-white'),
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

// Shared by the coverage fill layer and its legend swatches so they render the same color.
const COVERAGE_FILL_OPACITY = 0.4;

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
    INIT_LON: -118.3437,
    INIT_ZOOM: 9.1,
    MIN_ZOOM: 8,
    MAX_BOUNDS: [
      [-119.2437, 33.0522],
      [-117.2437, 35.0522],
    ] as LngLatBoundsLike,
  },
};

const SF_PETITION_URL =
  'https://actionnetwork.org/petitions/c82673e06cdb46c09bc9fda6f5edc89615b254a4?hash=06177fd74d2c358d85bfa8186d2d22c1';

export {
  SF_PETITION_URL,
  type City,
  DEFAULT_YEAR,
  CITY_MAP,
  LINE_HEIGHT,
  FONT,
  COLORS,
  BREAKPOINTS,
  MAP_CONFIG,
  COVERAGE_FILL_OPACITY,
  CHART_YEAR_RANGE_LONG,
  CHART_YEAR_RANGE_SHORT,
  PIPELINE_STATUSES,
};
