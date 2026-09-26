import type { Status } from './project';

interface CoverageGaps extends GeoJSON.FeatureCollection {
  features: CoverageGap[];
}

interface CoverageGap extends GeoJSON.Feature {
  properties: CoverageGapProperties;
}

interface CoverageGapProperties {
  covered: boolean;
  population: number;
  popDensity: number;
  status: Status | null;
}

interface PopulationCoverageSummary {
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

export type {
  CoverageGaps,
  CoverageGap,
  CoverageGapProperties,
  PopulationCoverageSummary,
};
