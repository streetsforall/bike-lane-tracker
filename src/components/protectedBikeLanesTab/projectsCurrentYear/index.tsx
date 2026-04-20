import ProjectMapCurrentYear from './ProjectMapCurrentYear';
import ProjectTableCurrentYear from './ProjectTableCurrentYear';
import { Status, type RawProjects } from '../../../@types/rawProject';
import projectData from '../../../data/completedProjectsGeoFiltered.json';

// Config
const CURRENT_YEAR = 2025;

function CurrentYearProjects() {
  // Filter for projects still in progress or completed in current year
  const projects = (projectData as RawProjects).features.filter((feature) => {
    const status = feature.properties?.status;
    const completionYear = feature.properties?.completion_year;
    const statusLabel = status ? Status[status as Status] : undefined;

    return statusLabel !== Status.complete || completionYear === CURRENT_YEAR;
  });

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCurrentYear projects={projects} />
      <ProjectTableCurrentYear projects={projects} />
    </div>
  );
}

export default CurrentYearProjects;
