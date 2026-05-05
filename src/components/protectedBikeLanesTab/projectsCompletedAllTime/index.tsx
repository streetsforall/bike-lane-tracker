import ProjectMapCompletedAllTime from './ProjectMapCompletedAllTime';
import ProjecTableCompletedAllTime from './ProjectTableCompletedAllTime';
import { STATUS, type RawProject } from '../../../@types/rawProject';

function ProjectsCompletedAllTime({
  projectsMerged,
}: {
  projectsMerged: RawProject[];
}) {
  const projectsMergedCompleted = projectsMerged.filter((feature) => {
    return STATUS[feature.properties?.status] === STATUS.complete;
  });

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCompletedAllTime
        projectsMergedCompleted={projectsMergedCompleted}
      />
      <ProjecTableCompletedAllTime
        projectsMergedCompleted={projectsMergedCompleted}
      />
    </div>
  );
}

export default ProjectsCompletedAllTime;
