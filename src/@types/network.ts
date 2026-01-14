import { type TableColumn } from './table';

export interface Networks extends GeoJSON.FeatureCollection {
  features: Network[];
}

export interface Network extends GeoJSON.Feature {
  properties: NetworkProperties;
}

export interface NetworkProperties {
  status: Status;
  name: string;
  street: string;
  miles: number;
  start: string;
  end?: string;
  aaa_t: string;
}

export const Status = {
  complete: 'Completed',
  construction: 'Under Construction',
  planning: 'In Planning',
  stalled: 'Stalled',
} as const;
export type Status = keyof typeof Status;

export interface NetworkTableColumn extends TableColumn {
  id: keyof NetworkProperties | 'years';
  label: string;
}
