export interface RawProjects extends GeoJSON.FeatureCollection {
  features: RawProject[];
}

export interface RawProject extends GeoJSON.Feature {
  properties: RawProjectProperties;
}

export interface RawProjectProperties {
  // TODO:
  // -- add status field
  // -- clean up types and columns
  // -- longterm: city
  id: number;
  ':id': string; // should be unique id
  cnn: string; // should be number
  ':updated_at': string; // should be Date
  objectid: string; // should be number
  streetname: string;
  from_st: string;
  to_st: string;
  aaa_t: string; // bike lane class
  facility_t: string; // bike lane type (not for safe st)
  install_yr: number;
  install_mo: number;
  update_yr: number;
  update_mo: number;
  completion_year: number; // source of truth for project completion
  length: number; // in miles
}

export interface RawProjectSum {
  year: number;
  length: number;
}
