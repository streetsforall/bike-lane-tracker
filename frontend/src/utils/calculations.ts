import combine from '@turf/combine';
import type {
  CoverageGaps,
  CoverageGapProperties,
  PopulationCoverageSummary,
} from '../@types/coverageGap';
import type { LaneMilesByYear, Project, Projects } from '../@types/project';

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
 * Sums lane miles of completed projects by completion year.
 *
 * @param projects {Projects} The projects to summarize
 * @returns {LaneMilesByYear[]} Completed lane miles per year, sorted ascending by year
 */
function summarizeCompletedLaneMilesByYear(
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

/**
 * Sums lane miles of projects that are not yet complete.
 *
 * @param projects {Projects} The projects to summarize
 * @returns {number} Total lane miles across construction, planning, and stalled projects
 */
function summarizePipelineLaneMiles(projects: Projects): number {
  return projects.features.reduce((total, { properties }) => {
    return !properties.status || properties.status === 'complete'
      ? total
      : total + properties.laneMiles;
  }, 0);
}

/**
 * Turf combine only supports valid line geometries, so guard before combining.
 */
function isLineGeometry(
  geometry: GeoJSON.Geometry,
): geometry is GeoJSON.LineString | GeoJSON.MultiLineString {
  return (
    geometry?.type === 'LineString' || geometry?.type === 'MultiLineString'
  );
}

/**
 * This function takes two GeoJSON line geometries and combines them into a single
 * MultiLineString using Turf.
 *
 * @param existingGeometry {GeoJSON.Geometry} The existing geometry to which new segments will be added
 * @param newGeometry {GeoJSON.Geometry} The new geometry whose segments will be added
 * @returns {GeoJSON.Geometry} A MultiLineString geometry containing all segments from both input geometries
 */
function combineLineGeometries(
  existingGeometry: GeoJSON.Geometry,
  newGeometry: GeoJSON.Geometry,
): GeoJSON.Geometry {
  if (!isLineGeometry(existingGeometry) || !isLineGeometry(newGeometry)) {
    return existingGeometry;
  }

  const combined = combine({
    type: 'FeatureCollection',
    features: [
      { type: 'Feature', properties: {}, geometry: existingGeometry },
      { type: 'Feature', properties: {}, geometry: newGeometry },
    ],
  });

  const combinedGeometry = combined.features[0]?.geometry;

  if (combinedGeometry?.type === 'MultiLineString') {
    return combinedGeometry;
  }

  return existingGeometry;
}

/**
 * This function takes an array of projects with features and geometries, and merges projects that
 * have the same 'streetName', 'completionYear', and 'status' properties. Geometries are combined into a single MultiLineString, and lane miles
 * are summed. All other properties are from the first project encountered for that combination.
 *
 * @param projects {Project[]} An array of project objects to be merged by street name, completion year, and status
 * @returns {Project[]} An array of merged projects by street name, completion year, and status
 */
function mergeProjects(projects: Project[]): Project[] {
  const projectsByStreet = new Map<string, Project>();

  projects.forEach((project) => {
    const streetName = project.properties.streetName;
    const completionYear = project.properties.completionYear;
    const status = project.properties.status;
    const groupKey = `${streetName}|${completionYear}|${status}`;
    const existingProject = projectsByStreet.get(groupKey);

    if (!existingProject) {
      projectsByStreet.set(groupKey, project);
    } else {
      projectsByStreet.set(groupKey, {
        type: existingProject.type,
        geometry: combineLineGeometries(
          existingProject.geometry,
          project.geometry,
        ),
        properties: {
          ...existingProject.properties,
          laneMiles:
            existingProject.properties.laneMiles + project.properties.laneMiles,
        },
      });
    }
  });

  return Array.from(projectsByStreet.values());
}

export {
  isFullyCovered,
  summarizePopulationCoverage,
  summarizeCompletedLaneMilesByYear,
  summarizePipelineLaneMiles,
  mergeProjects,
};
