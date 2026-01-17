import { type TableColumn } from './table';

export interface Projects extends GeoJSON.FeatureCollection {
  features: Project[];
}

export interface Project extends GeoJSON.Feature {
  properties: ProjectProperties;
}

export interface ProjectProperties {
  status: Status;
  name: string;
  street: string;
  miles: number;
  start: string;
  end?: string;
  /** Bike lane class */
  aaa_t?: string;
}

export const Status = {
  complete: 'Completed',
  construction: 'Under Construction',
  planning: 'In Planning',
  stalled: 'Stalled',
} as const;
export type Status = keyof typeof Status;

export interface PopupInfo {
  longitude: number;
  latitude: number;
  name: string;
  status: Status;
  miles: number;
  startDate: string;
  endDate: string;
}

export interface ProjectTableColumn extends TableColumn {
  id: keyof ProjectProperties | 'years';
  label: string;
}
