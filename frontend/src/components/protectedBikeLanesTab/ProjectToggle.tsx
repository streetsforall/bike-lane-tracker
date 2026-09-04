import * as Tabs from '@radix-ui/react-tabs';
import combine from '@turf/combine';
import ProjectsCompletedAllTime from './projectsCompletedAllTime';
import ProjectsCurrentYear from './projectsCurrentYear';
import CoverageGapsTab from './coverageGaps';
import CoverageGapsByStatusTab from './coverageGapsByStatus';
import { type Projects, type Project } from '../../@types/project';
import { type CoverageGaps } from '../../@types/coverageGap';
import { type City } from '../../utils/constants';

type LineGeometry = GeoJSON.LineString | GeoJSON.MultiLineString;

/**
 * Turf combine only supports valid line geometries, so we guard before combining.
 */
function isLineGeometry(geometry: GeoJSON.Geometry): geometry is LineGeometry {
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

function ProjectToggle({
  projects,
  coverageGapsData,
  selectedCity,
}: {
  projects: Projects;
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  const projectsMerged = mergeProjects(projects.features);

  const toggles = [
    {
      id: `all-time-${selectedCity.toLowerCase().replaceAll(' ', '-')}`,
      title: 'Completed All-Time',
      content: (
        <ProjectsCompletedAllTime
          projectsMerged={projectsMerged}
          selectedCity={selectedCity}
        />
      ),
    },
    {
      id: `upcoming-${selectedCity.toLowerCase().replaceAll(' ', '-')}`,
      title: `Upcoming Projects`,
      content: (
        <ProjectsCurrentYear
          projectsMerged={projectsMerged}
          selectedCity={selectedCity}
        />
      ),
    },
    {
      id: `coverage-gaps-${selectedCity.toLowerCase().replaceAll(' ', '-')}`,
      title: 'Coverage Gaps',
      content: (
        <CoverageGapsTab
          coverageGapsData={coverageGapsData}
          selectedCity={selectedCity}
        />
      ),
    },
    {
      id: `coverage-by-status-${selectedCity.toLowerCase().replaceAll(' ', '-')}`,
      title: 'Coverage by Status',
      content: (
        <CoverageGapsByStatusTab
          coverageGapsData={coverageGapsData}
          selectedCity={selectedCity}
        />
      ),
    },
  ];

  return (
    <section>
      <h2 className="mb-6 font-bold text-2xl">Protected Bike Lane Projects</h2>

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
                data-[state=active]:bg-orange-light data-[state=active]:not-first:border-l data-[state=active]:border-orange data-[state=active]:not-first:-ml-px data-[state=active]:text-gray-dark"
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
