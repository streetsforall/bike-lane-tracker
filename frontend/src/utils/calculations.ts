import type {
  CoverageGaps,
  CoverageGapProperties,
  PopulationCoverageSummary,
} from '../@types/coverageGap';

// A block piece only counts as covered once its nearby protected lane is
// actually complete — `covered` alone also matches construction/planning/stalled.
export function isFullyCovered(properties: CoverageGapProperties): boolean {
  return properties.covered && properties.status === 'complete';
}

export function summarizePopulationCoverage(
  coverageGaps: CoverageGaps,
): PopulationCoverageSummary {
  let coveredPopulation = 0;
  let uncoveredPopulation = 0;

  coverageGaps.features.forEach((feature) => {
    if (isFullyCovered(feature.properties)) {
      coveredPopulation += feature.properties.population;
    } else {
      uncoveredPopulation += feature.properties.population;
    }
  });

  const totalPopulation = coveredPopulation + uncoveredPopulation;
  const coveredPercent = totalPopulation
    ? (coveredPopulation / totalPopulation) * 100
    : 0;

  return {
    coveredPopulation,
    uncoveredPopulation,
    totalPopulation,
    coveredPercent,
  };
}
