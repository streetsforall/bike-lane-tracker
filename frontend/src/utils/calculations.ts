import type {
  CoverageGaps,
  CoverageGapProperties,
  PopulationCoverageSummary,
} from '../@types/coverageGap';
import type { LaneMilesByYear, Projects } from '../@types/project';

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
  let constructionPopulation = 0;
  let planningPopulation = 0;
  let stalledPopulation = 0;

  coverageGaps.features.forEach((feature) => {
    const { population, status } = feature.properties;

    if (isFullyCovered(feature.properties)) {
      coveredPopulation += population;
    } else {
      uncoveredPopulation += population;
    }

    if (status === 'construction') {
      constructionPopulation += population;
    } else if (status === 'planning') {
      planningPopulation += population;
    } else if (status === 'stalled') {
      stalledPopulation += population;
    }
  });

  const totalPopulation = coveredPopulation + uncoveredPopulation;
  const coveredPercent = totalPopulation
    ? (coveredPopulation / totalPopulation) * 100
    : 0;

  const pipelinePopulation =
    constructionPopulation + planningPopulation + stalledPopulation;
  const pipelinePercent = totalPopulation
    ? (pipelinePopulation / totalPopulation) * 100
    : 0;

  return {
    coveredPopulation,
    uncoveredPopulation,
    totalPopulation,
    coveredPercent,
    pipelinePopulation,
    pipelinePercent,
    constructionPopulation,
    planningPopulation,
    stalledPopulation,
  };
}

export function summarizeCompletedLaneMilesByYear(
  projects: Projects,
): LaneMilesByYear[] {
  const laneMilesByYear = new Map<number, number>();

  projects.features.forEach(({ properties }) => {
    const { status, completionYear, laneMiles } = properties;
    if (status !== 'complete' || completionYear === null) {
      return;
    }

    laneMilesByYear.set(
      completionYear,
      (laneMilesByYear.get(completionYear) ?? 0) + laneMiles,
    );
  });

  return Array.from(laneMilesByYear, ([completionYear, laneMiles]) => ({
    completionYear,
    laneMiles,
  })).sort((a, b) => a.completionYear - b.completionYear);
}

export function summarizePipelineLaneMiles(projects: Projects): number {
  return projects.features.reduce((total, { properties }) => {
    return !properties.status || properties.status === 'complete'
      ? total
      : total + properties.laneMiles;
  }, 0);
}
