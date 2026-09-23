import { type TableColumn } from './table';

export const STATUS_LABELS = {
  complete: 'Completed',
  construction: 'Construction',
  planning: 'Planning',
  stalled: 'Stalled',
  gap: 'Critical Gap',
} as const;
export type Status = keyof typeof STATUS_LABELS;

export interface Projects extends GeoJSON.FeatureCollection {
  features: Project[];
}

export interface Project extends GeoJSON.Feature {
  properties: ProjectProperties;
}

export interface ProjectProperties {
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
  sourceUpdatedAt: string;
}

export interface PopupInfo {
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

export interface ProjectTableColumn extends TableColumn {
  id: keyof ProjectProperties | string;
  label: string;
}

export interface LaneMilesByYear {
  completionYear: number;
  laneMiles: number;
}
