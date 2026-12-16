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
import type { CoverageGaps } from '../@types/coverageGap';
import type {
  NetworkConnectivityStats,
  NetworkConnectivityTract,
} from '../@types/networkConnectivity';
import type { CityData, Projects } from '../@types/project';
import type { City } from './constants';

// Each city's data, kept apart from the settings in CITY_MAP, which every page uses
const CITY_DATA: Record<City, CityData> = {
  'San Francisco': {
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
    bikewayData: losAngelesBikewayData as Projects,
    coverageGapsData: losAngelesCoverageGapsData as CoverageGaps,
    connectivityData: losAngelesConnectivityData as NetworkConnectivityStats[],
    connectivityTractsData:
      losAngelesConnectivityTractsData as NetworkConnectivityTract[],
    boundaryData: losAngelesBoundaryData as GeoJSON.FeatureCollection,
    highInjuryNetworkData:
      losAngelesHighInjuryNetworkData as GeoJSON.FeatureCollection,
  },
};

export { CITY_DATA };
