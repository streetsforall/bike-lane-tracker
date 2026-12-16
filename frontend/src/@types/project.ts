import type { CoverageGaps } from './coverageGap';
import type {
  NetworkConnectivityStats,
  NetworkConnectivityTract,
} from './networkConnectivity';
import { type TableColumn } from './table';

const STATUS_LABELS = {
  complete: 'Completed',
  construction: 'Construction',
  planning: 'Planning',
  stalled: 'Stalled',
  gap: 'Critical Gap',
} as const;
type Status = keyof typeof STATUS_LABELS;

// Display labels for bikewayClass values from the ETL (see BikewayClass in etl constants)
const BIKEWAY_CLASS_LABELS: Record<string, string> = {
  I: 'Class I (Off-Street Path)',
  II: 'Class II (Bike Lane)',
  III: 'Class III (Bike Route)',
  IV: 'Class IV (Separated Bikeway)',
  'SLOW STREET': 'Slow Street',
};

// Shorter labels for tight spaces like table cells
const BIKEWAY_CLASS_SHORT_LABELS: Record<string, string> = {
  I: 'Class I',
  II: 'Class II',
  III: 'Class III',
  IV: 'Class IV',
  'SLOW STREET': 'Slow Street',
};

type CompletionType = 'new' | 'upgrade';

interface Projects extends GeoJSON.FeatureCollection {
  features: Project[];
}

interface Project extends GeoJSON.Feature {
  properties: ProjectProperties;
}

interface ProjectProperties {
  sourceId: string;
  streetName: string;
  streetFrom: string | null;
  streetTo: string | null;
  projectName: string | null;
  projectUrl: string | null;
  projectNotes: string | null;
  bikewayClass: string | null;
  completionYear: number | null;
  completionMonth: number | null;
  completionType: CompletionType | null;
  installYear: number | null;
  installMonth: number | null;
  /** Only set when completionType is "upgrade" */
  upgradeYear: number | null;
  upgradeMonth: number | null;
  status: Status;
  laneMiles: number;
  source: string;
  rowUpdatedAt: string | null;
}

interface PopupInfo {
  longitude: number;
  latitude: number;
  name: string | null;
  projectName: string | null;
  projectUrl: string | null;
  projectNotes: string | null;
  status: Status;
  miles: number;
  bikewayClass: string | null;
  completionYear: number | null;
  completionType: CompletionType | null;
  showStatus: boolean;
  isGap: boolean;
}

interface ProjectTableColumn extends TableColumn {
  id: keyof ProjectProperties | string;
  label: string;
}

interface LaneMilesByYear {
  completionYear: number;
  /** newLaneMiles + upgradeLaneMiles */
  laneMiles: number;
  newLaneMiles: number;
  upgradeLaneMiles: number;
}

/** Total lane miles of the projects with each status */
type LaneMilesByStatus = Record<Status, number>;

/** A city's data files (frontend/src/data), everything its page draws */
interface CityData {
  bikewayData: Projects;
  coverageGapsData: CoverageGaps;
  connectivityData: NetworkConnectivityStats[];
  connectivityTractsData: NetworkConnectivityTract[];
  boundaryData: GeoJSON.FeatureCollection;
  highInjuryNetworkData: GeoJSON.FeatureCollection;
}

export {
  STATUS_LABELS,
  BIKEWAY_CLASS_LABELS,
  BIKEWAY_CLASS_SHORT_LABELS,
  type Status,
  type CompletionType,
  type Projects,
  type Project,
  type ProjectProperties,
  type PopupInfo,
  type ProjectTableColumn,
  type LaneMilesByYear,
  type LaneMilesByStatus,
  type CityData,
};
