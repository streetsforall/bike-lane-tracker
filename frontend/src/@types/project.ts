import { type TableColumn } from './table';

export const STATUS_LABELS = {
  complete: 'Completed',
  construction: 'Construction',
  planning: 'Planning',
  stalled: 'Stalled',
} as const;
export type Status = keyof typeof STATUS_LABELS;

export interface Projects extends GeoJSON.FeatureCollection {
  features: Project[];
}

export interface Project extends GeoJSON.Feature {
  properties: ProjectProperties;
}

export interface ProjectProperties {
  source_id: string;
  street_name: string;
  street_from: string | null;
  street_to: string | null;
  project_name: string | null;
  project_url: string | null;
  bikeway_class: string;
  completion_year: number | null;
  completion_month: number | null;
  status: Status;
  lane_miles: number;
  city: string;
  source: string;
  source_updated_at: string;
}

export interface ProjectYearlySum {
  year: number;
  lane_miles: number;
}

export interface PopupInfo {
  longitude: number;
  latitude: number;
  name: string | null;
  projectName: string | null;
  projectUrl: string | null;
  status: Status;
  miles: number;
  completedLabel: string;
}

export interface ProjectTableColumn extends TableColumn {
  id: keyof ProjectProperties | string;
  label: string;
}
