import ProjectMapCompletedAllTime from './ProjectMapCompletedAllTime';
import ProjecTableCompletedAllTime from './ProjectTableCompletedAllTime';
import type { Projects } from '../../../@types/project';
import projectData from '../../../data/projectsGeo.json';

function ProjectsCompletedAllTime() {
  // Filter for completed projects
  const projects = (projectData as Projects).features.filter((feature) => {
    const status = feature.properties?.status;

    return status === 'complete';
  });

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCompletedAllTime projects={projects} />
      <ProjecTableCompletedAllTime projects={projects} />
    </div>
  );
}

export default ProjectsCompletedAllTime;
