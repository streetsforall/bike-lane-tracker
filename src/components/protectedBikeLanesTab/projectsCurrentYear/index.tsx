import ProjectMapCurrentYear from './ProjectMapCurrentYear';
import ProjectTableCurrentYear from './ProjectTableCurrentYear';
import {
  STATUS,
  type Status,
  type RawProjects,
  type RawProject,
} from '../../../@types/rawProject';
import projectData from '../../../data/completedProtectedAllTimeSanFrancisco2026-04-30.json';

// Config
const CURRENT_YEAR = 2025;

function toMultiLineStringCoordinates(geometry: GeoJSON.Geometry) {
  if (geometry.type === 'LineString') {
    return [geometry.coordinates];
  }

  if (geometry.type === 'MultiLineString') {
    return geometry.coordinates;
  }

  return null;
}

function mergeLineGeometries(
  existingGeometry: GeoJSON.Geometry,
  newGeometry: GeoJSON.Geometry,
): GeoJSON.Geometry {
  const existingCoordinates = toMultiLineStringCoordinates(existingGeometry);
  const newCoordinates = toMultiLineStringCoordinates(newGeometry);

  if (!existingCoordinates || !newCoordinates) {
    return existingGeometry;
  }

  return {
    type: 'MultiLineString',
    coordinates: [...existingCoordinates, ...newCoordinates],
  };
}

function unionProjectsByStreet(projects: RawProject[]): RawProject[] {
  const projectsByStreet = new Map<string, RawProject>();

  projects.forEach((project) => {
    const streetName = project.properties.street_name;
    const existingProject = projectsByStreet.get(streetName);

    if (!existingProject) {
      projectsByStreet.set(streetName, {
        ...project,
        properties: {
          ...project.properties,
        },
      });
    } else {
      projectsByStreet.set(streetName, {
        ...existingProject,
        properties: {
          ...existingProject.properties,
          lane_miles:
            existingProject.properties.lane_miles +
            project.properties.lane_miles,
        },
        geometry: mergeLineGeometries(
          existingProject.geometry,
          project.geometry,
        ),
      });
    }
  });

  return [...projectsByStreet.values()];
}

function CurrentYearProjects() {
  // Filter for projects still in progress or completed in current year
  const projects = (projectData as RawProjects).features.filter((feature) => {
    const statusProp = feature.properties?.status;
    const completionYear = feature.properties?.completion_year;
    const statusLabel = statusProp ? STATUS[statusProp as Status] : undefined;

    return statusLabel !== STATUS.complete || completionYear === CURRENT_YEAR;
  });

  // TODO: this is a simple union by street name - will need consider more complex logic
  const unionedProjects = unionProjectsByStreet(projects);

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCurrentYear projects={unionedProjects} />
      <ProjectTableCurrentYear projects={unionedProjects} />
    </div>
  );
}

export default CurrentYearProjects;
