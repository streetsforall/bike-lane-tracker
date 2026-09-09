import { useState } from 'react';
import combine from '@turf/combine';
import ProjectMap from './ProjectMap';
import ProjectTable from './ProjectTable';
import CoverageStats from './CoverageStats';
import { type Projects, type Project } from '../../../@types/project';
import { type CoverageGaps } from '../../../@types/coverageGap';
import { type CoverageChoice } from '../../../@types/map';
import { type City } from '../../../utils/constants';

/**
 * Turf combine only supports valid line geometries, so we guard before combining.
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

function ProjectMapSection({
  projects,
  coverageGapsData,
  selectedCity,
}: {
  projects: Projects;
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  const projectsMerged = mergeProjects(projects.features);

  const completedProjects = projectsMerged.filter(
    (project) => project.properties.status === 'complete',
  );
  const pipelineProjects = projectsMerged.filter(
    (project) => project.properties.status !== 'complete',
  );

  const completedProjectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: completedProjects,
  };
  const pipelineProjectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: pipelineProjects,
  };

  const [completedOn, setCompletedOn] = useState(true);
  const [pipelineOn, setPipelineOn] = useState(true);
  const [coverageOn, setCoverageOn] = useState(false);
  const [coverageChoice, setCoverageChoice] =
    useState<CoverageChoice>('completed');

  return (
    <section>
      <h2 className="mb-6 font-bold text-2xl">Protected Bike Lane Projects</h2>

      <div className="flex flex-col gap-12">
        <ProjectMap
          selectedCity={selectedCity}
          completedOn={completedOn}
          pipelineOn={pipelineOn}
          coverageOn={coverageOn}
          coverageChoice={coverageChoice}
          onToggleCompleted={() => setCompletedOn((value) => !value)}
          onTogglePipeline={() => setPipelineOn((value) => !value)}
          onToggleCoverage={() => setCoverageOn((value) => !value)}
          onCoverageChoiceChange={setCoverageChoice}
          completedProjectsGeoJson={completedProjectsGeoJson}
          pipelineProjectsGeoJson={pipelineProjectsGeoJson}
          coverageGapsData={coverageGapsData}
        />

        <CoverageStats coverageGapsData={coverageGapsData} />

        <ProjectTable projectsMerged={pipelineProjects} />
      </div>
    </section>
  );
}

export default ProjectMapSection;
