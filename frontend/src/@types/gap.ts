export interface Gaps extends GeoJSON.FeatureCollection {
  features: Gap[];
}

export interface Gap extends GeoJSON.Feature {
  properties: GapProperties;
}

export interface GapProperties {
  name: string;
  area: number;
  related_projects?: string[];
}
