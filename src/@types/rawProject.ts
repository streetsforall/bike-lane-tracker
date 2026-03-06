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
  id: number;
  cnn: string; // TODO: to number?
  objectid: string; // TODO: to number?
  streetname: string;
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
}
export interface RawProjectSum {
  year: number;
  length_miles: number;
}
