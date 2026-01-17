import ProjectMapCurrentYear from './ProjectMapCurrentYear';
import ProjecTableCurrentYear from './ProjectTableCurrentYear';
import type { Projects } from '../../../@types/project';
import projectData from '../../../data/projectsGeo.json';

// Config
const CURRENT_YEAR = 2025;

function CurrentYearProjects() {
  // Filter for projects still in progress or completed in current year
  const projects = (projectData as Projects).features.filter((feature) => {
    const status = feature.properties?.status;
    const endDate = feature.properties.end && new Date(feature.properties.end);
    const endYear = endDate && endDate.getFullYear();

    return status !== 'complete' || endYear === CURRENT_YEAR;
  });

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCurrentYear projects={projects} />
      <ProjecTableCurrentYear projects={projects} />
    </div>
  );
}

export default CurrentYearProjects;
