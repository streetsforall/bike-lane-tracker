import ProjectMapCompletedAllTime from './ProjectMapCompletedAllTime';
import ProjectTableCompletedAllTime from './ProjectTableCompletedAllTime';
import { STATUS, type Project } from '../../../@types/project';

function ProjectsCompletedAllTime({
  projectsMerged,
}: {
  projectsMerged: Project[];
}) {
  const projectsMergedCompleted = projectsMerged.filter((feature) => {
    return STATUS[feature.properties?.status] === STATUS.complete;
  });

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCompletedAllTime
        projectsMergedCompleted={projectsMergedCompleted}
      />
      <ProjectTableCompletedAllTime
        projectsMergedCompleted={projectsMergedCompleted}
      />
    </div>
  );
}

export default ProjectsCompletedAllTime;
