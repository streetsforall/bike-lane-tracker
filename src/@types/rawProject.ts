import { type TableColumn } from './table';

export interface RawProjects extends GeoJSON.FeatureCollection {
  features: RawProject[];
}

export interface RawProject extends GeoJSON.Feature {
  properties: RawProjectProperties;
}

export const Status = {
  complete: 'Completed',
  construction: 'Under Construction',
  planning: 'In Planning',
  stalled: 'Stalled',
} as const;
export type Status = keyof typeof Status;

export interface RawProjectProperties {
  source_id: string;
  cnn: number;
  street_name: string;
  from_street: string;
  to_street: string;
  aaa_t: string; // bike lane class
  install_year: number;
  install_month: number;
  update_year: number;
  update_month: number;
  completion_year: number;
  status: Status;
  length_miles: number;
  source: string;
  data_as_of: string;
  data_loaded_at: string;
}
export interface RawProjectSum {
  year: number;
  length_miles: number;
}

export interface PopupInfo {
  longitude: number;
  latitude: number;
  name: string;
  status: Status;
  miles: number;
  updateDate: string;
}
export interface ProjectTableColumn extends TableColumn {
  id: keyof RawProjectProperties | string;
  label: string;
}
