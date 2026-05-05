import * as Tabs from '@radix-ui/react-tabs';
import ProjectsCompletedAllTime from './projectsCompletedAllTime';
import ProjectsCurrentYear from './projectsCurrentYear';
import {
  STATUS,
  type Status,
  type RawProjects,
  type RawProject,
} from '../../@types/rawProject';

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
 * have the same 'street_name', 'completion_year', and 'status' properties. Geometries are combined into a single MultiLineString, and lane miles
 * are summed. All other properties are from the first project encountered for that combination.
 *
 * @param projects {RawProject[]} An array of raw project objects to be merged by street name, completion year, and status
 * @returns {RawProject[]} An array of merged projects by street name, completion year, and status
 */
function mergeProjects(projects: RawProject[]): RawProject[] {
  const projectsByStreet = new Map<string, RawProject>();

  projects.forEach((project) => {
    const streetName = project.properties.street_name;
    const completionYear = project.properties.completion_year;
    const status = project.properties.status;
    const groupKey = `${streetName}|${completionYear}|${status}`;
    const existingProject = projectsByStreet.get(groupKey);

    if (!existingProject) {
      projectsByStreet.set(groupKey, project);
    } else {
      projectsByStreet.set(groupKey, {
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

function ProjectToggle({ projects }: { projects: RawProjects }) {
  // Filter for projects still in progress or completed in current year
  const projectsCurrentYear = projects.features.filter((feature) => {
    const statusProp = feature.properties?.status;
    const completionYear = feature.properties?.completion_year;
    const statusLabel = statusProp ? STATUS[statusProp as Status] : undefined;

    return statusLabel !== STATUS.complete || completionYear === CURRENT_YEAR;
  });

  const projectsMerged = mergeProjects(projectsCurrentYear);

  const projectsAllTimeComplete = projects.features.filter((feature) => {
    const statusProp = feature.properties?.status;
    const statusLabel = statusProp ? STATUS[statusProp as Status] : undefined;

    return statusLabel === STATUS.complete;
  });

  const projectsAllTimeMerged = mergeProjects(projectsAllTimeComplete);

  const toggles = [
    {
      id: '2025',
      title: '2025 Projects',
      content: <ProjectsCurrentYear projectsMerged={projectsMerged} />,
    },
    {
      id: 'all-time',
      title: 'Completed All-Time',
      content: (
        <ProjectsCompletedAllTime projectsMerged={projectsAllTimeMerged} />
      ),
    },
  ];

  return (
    <section>
      <h2 className="mb-6 font-bold text-2xl">
        SF Protected Bike Lane Projects
      </h2>

      <Tabs.Root className="flex flex-col" defaultValue={toggles[0].id}>
        <Tabs.List
          className="flex shrink-0 justify-start"
          aria-label="Projects"
        >
          {
            // Toggles
            toggles.map((toggle) => (
              <Tabs.Trigger
                className="group flex cursor-pointer select-none items-center gap-4 px-3 py-2 first:rounded-l-lg last:rounded-r-lg border not-first:border-l-0 border-gray-light leading-tight text-lg text-gray
                data-[state=active]:bg-orange-light data-[state=active]:not-first:border-l data-[state=active]:border-orange data-[state=active]:not-first:-ml-[1px] data-[state=active]:text-gray-dark"
                value={toggle.id}
                key={toggle.id}
              >
                {toggle.title}
              </Tabs.Trigger>
            ))
          }
        </Tabs.List>

        {
          // Toggle contents
          toggles.map((toggle) => (
            <Tabs.Content
              className="grow pt-6"
              value={toggle.id}
              key={toggle.id}
            >
              {toggle.content}
            </Tabs.Content>
          ))
        }
      </Tabs.Root>
    </section>
  );
}

export default ProjectToggle;
