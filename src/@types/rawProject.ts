import { type TableColumn } from './table';

export interface RawProjects extends GeoJSON.FeatureCollection {
  features: RawProject[];
}

export interface RawProject extends GeoJSON.Feature {
  properties: RawProjectProperties;
}

export const STATUS = {
  complete: 'Completed',
  construction: 'Under Construction',
  planning: 'In Planning',
  stalled: 'Stalled',
} as const;
export type Status = keyof typeof STATUS;

export interface RawProjectProperties {
  source_id: string;
  street_name: string;
  street_from: string | null;
  street_to: string | null;
  project_name: string | null;
  bikeway_class: string;
  completion_year: number | null;
  completion_month: number | null;
  status: Status;
  lane_miles: number;
  city: string;
  source: string;
  source_updated_at: string;
}
export interface RawProjectSum {
  year: number;
  lane_miles: number;
}

export interface PopupInfo {
  longitude: number;
  latitude: number;
  name: string;
  status: Status;
  miles: number;
  completedLabel: string;
}
export interface ProjectTableColumn extends TableColumn {
  id: keyof RawProjectProperties | string;
  label: string;
}
