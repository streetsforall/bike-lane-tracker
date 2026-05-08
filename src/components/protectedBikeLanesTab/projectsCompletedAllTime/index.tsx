import ProjectMapCompletedAllTime from './ProjectMapCompletedAllTime';
import ProjectTableCompletedAllTime from './ProjectTableCompletedAllTime';
import { STATUS_LABELS, type Project } from '../../../@types/project';

function ProjectsCompletedAllTime({
  projectsMerged,
}: {
  projectsMerged: Project[];
}) {
  const projectsMergedCompleted = projectsMerged.filter((feature) => {
    const status = STATUS_LABELS[feature.properties?.status];
    return status === STATUS_LABELS.complete;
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
