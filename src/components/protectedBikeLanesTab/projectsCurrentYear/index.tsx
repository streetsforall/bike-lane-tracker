import ProjectMapCurrentYear from './ProjectMapCurrentYear';
import ProjectTableCurrentYear from './ProjectTableCurrentYear';
import {
  STATUS,
  type Status,
  type RawProjects,
  type RawProject,
} from '../../../@types/rawProject';

// Config
const CURRENT_YEAR = 2025; // TODO: update dynamically or via env variable?

/**
 * This function takes a GeoJSON geometry object and returns an array of coordinate arrays in the
 * format of a MultiLineString to display on map.
 *
 * @param geometry  A GeoJSON geometry object, expected to be either a LineString or MultiLineString
 * @returns {GeoJSON.Position[][] | null} An array of coordinate arrays matching the MultiLineString format
 */
function toMultiLineStringCoordinates(
  geometry: GeoJSON.Geometry,
): GeoJSON.Position[][] | null {
  if (geometry.type === 'LineString') {
    return [geometry.coordinates];
  }

  if (geometry.type === 'MultiLineString') {
    return geometry.coordinates;
  }

  return null;
}

/**
 * This function takes two GeoJSON geometry objects (expected to be LineString or MultiLineString)
 * and adds their coordinate segments into a single MultiLineString geometry.
 *
 * @param existingGeometry {GeoJSON.Geometry} The existing geometry to which new segments will be added
 * @param newGeometry {GeoJSON.Geometry} The new geometry whose segments will be added
 * @returns {GeoJSON.Geometry} A new MultiLineString geometry containing all segments from both input geometries
 */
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

/**
 * This function takes an array of projects with features and geometries, and merges projects that
 * have the same 'street_name' property. Geometries are combined into a single MultiLineString, and lane miles
 * are summed. All other properties are from the first project encountered for that street name.
 *
 * This is a simple union by street name and may need more complex logic in the future.
 *
 * @param projects {RawProject[]} An array of raw project objects to be merged by street name
 * @returns {RawProject[]} An array of merged projects by street name
 */
function unionProjectsByStreet(projects: RawProject[]): RawProject[] {
  const projectsByStreet = new Map<string, RawProject>();

  projects.forEach((project) => {
    const streetName = project.properties.street_name;
    const existingProject = projectsByStreet.get(streetName);

    if (!existingProject) {
      projectsByStreet.set(streetName, project);
    } else {
      projectsByStreet.set(streetName, {
        type: existingProject.type,
        geometry: mergeLineGeometries(
          existingProject.geometry,
          project.geometry,
        ),
        properties: {
          ...existingProject.properties,
          lane_miles:
            existingProject.properties.lane_miles +
            project.properties.lane_miles,
        },
      });
    }
  });

  return Array.from(projectsByStreet.values());
}

function CurrentYearProjects({ projects }: { projects: RawProjects }) {
  // Filter for projects still in progress or completed in current year
  const projectsCurrentYear = projects.features.filter((feature) => {
    const statusProp = feature.properties?.status;
    const completionYear = feature.properties?.completion_year;
    const statusLabel = statusProp ? STATUS[statusProp as Status] : undefined;

    return statusLabel !== STATUS.complete || completionYear === CURRENT_YEAR;
  });

  // TODO: this is a simple union by street name - will need consider more complex logic in the future
  const unionedProjects = unionProjectsByStreet(projectsCurrentYear);

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCurrentYear projects={unionedProjects} />
      <ProjectTableCurrentYear projects={unionedProjects} />
    </div>
  );
}

export default CurrentYearProjects;
