import { type TableColumn } from './table';

const STATUS_LABELS = {
  complete: 'Completed',
  construction: 'Construction',
  planning: 'Planning',
  stalled: 'Stalled',
  gap: 'Critical Gap',
} as const;
type Status = keyof typeof STATUS_LABELS;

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
  bikewayClass: string;
  completionYear: number | null;
  completionMonth: number | null;
  status: Status;
  laneMiles: number;
  city: string;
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
  completedLabel: string;
  showStatus: boolean;
  isGap: boolean;
}

interface ProjectTableColumn extends TableColumn {
  id: keyof ProjectProperties | string;
  label: string;
}

interface LaneMilesByYear {
  completionYear: number;
  laneMiles: number;
}

export {
  STATUS_LABELS,
  type Status,
  type Projects,
  type Project,
  type ProjectProperties,
  type PopupInfo,
  type ProjectTableColumn,
  type LaneMilesByYear,
};
