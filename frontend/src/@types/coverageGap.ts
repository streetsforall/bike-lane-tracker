import type { Status } from './project';

export interface CoverageGaps extends GeoJSON.FeatureCollection {
  features: CoverageGap[];
}

export interface CoverageGap extends GeoJSON.Feature {
  properties: CoverageGapProperties;
}

export interface CoverageGapProperties {
  covered: boolean;
  population: number;
  popDensity: number;
  status: Status | null;
}

export interface PopulationCoverageSummary {
  coveredPopulation: number;
  coveredPercent: number;
  uncoveredPopulation: number;
  pipelinePopulation: number;
  pipelinePercent: number;
  constructionPopulation: number;
  planningPopulation: number;
  stalledPopulation: number;
  totalPopulation: number;
}
