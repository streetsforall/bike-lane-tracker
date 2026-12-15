import type {
  CoverageGaps,
  CoverageGapProperties,
  PopulationCoverageSummary,
} from '../@types/coverageGap';
import type {
  LaneMilesByStatus,
  LaneMilesByYear,
  Projects,
} from '../@types/project';

/**
 * A block piece only counts as covered once its nearby protected lane is
 * actually complete — `covered` alone also matches construction/planning/stalled.
 *
 * @param properties {CoverageGapProperties} The coverage gap properties to check
 * @returns {boolean} Whether the block piece is covered by a completed protected lane
 */
function isFullyCovered(properties: CoverageGapProperties): boolean {
  return properties.covered && properties.status === 'complete';
}

/**
 * Aggregates population totals across coverage gap features by coverage and
 * pipeline status.
 *
 * @param coverageGaps {CoverageGaps} The coverage gap features to summarize
 * @returns {PopulationCoverageSummary} Population totals and percentages by coverage and pipeline status
 */
function summarizePopulationCoverage(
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

/**
 * Sums lane miles of completed projects by completion year, split into new
 * builds and upgrades of existing lanes.
 *
 * @param projects {Projects} The projects to summarize
 * @returns {LaneMilesByYear[]} Completed lane miles per year, sorted ascending by year
 */
function summarizeCompletedLaneMilesByYear(
  projects: Projects,
): LaneMilesByYear[] {
  const laneMilesByYear = new Map<number, LaneMilesByYear>();

  projects.features.forEach(({ properties }) => {
    const { status, completionYear, completionType, laneMiles } = properties;
    if (status !== 'complete' || completionYear === null) {
      return;
    }

    const yearTotals = laneMilesByYear.get(completionYear) ?? {
      completionYear,
      laneMiles: 0,
      newLaneMiles: 0,
      upgradeLaneMiles: 0,
    };
    yearTotals.laneMiles += laneMiles;
    if (completionType === 'upgrade') {
      yearTotals.upgradeLaneMiles += laneMiles;
    } else {
      yearTotals.newLaneMiles += laneMiles;
    }
    laneMilesByYear.set(completionYear, yearTotals);
  });

  return Array.from(laneMilesByYear.values()).sort(
    (a, b) => a.completionYear - b.completionYear,
  );
}

/**
 * Sums lane miles of projects by status.
 *
 * @param projects {Projects} The projects to summarize
 * @returns {LaneMilesByStatus} Total lane miles for each status
 */
function summarizeLaneMilesByStatus(projects: Projects): LaneMilesByStatus {
  const laneMilesByStatus: LaneMilesByStatus = {
    complete: 0,
    construction: 0,
    planning: 0,
    stalled: 0,
    gap: 0,
  };

  projects.features.forEach(({ properties }) => {
    const { status, laneMiles } = properties;
    // skip rows whose status is blank or misspelled in the source data
    if (status in laneMilesByStatus) {
      laneMilesByStatus[status] += laneMiles;
    }
  });

  return laneMilesByStatus;
}

export {
  isFullyCovered,
  summarizeLaneMilesByStatus,
  summarizePopulationCoverage,
  summarizeCompletedLaneMilesByYear,
};
