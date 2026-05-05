import ProjectMapCompletedAllTime from './ProjectMapCompletedAllTime';
import ProjecTableCompletedAllTime from './ProjectTableCompletedAllTime';
import { STATUS, type RawProject } from '../../../@types/rawProject';

function ProjectsCompletedAllTime({
  projectsMerged,
}: {
  projectsMerged: RawProject[];
}) {
  const projectsComplete = projectsMerged.filter((feature) => {
    return STATUS[feature.properties?.status] === STATUS.complete;
  });

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCompletedAllTime projectsMerged={projectsComplete} />
      <ProjecTableCompletedAllTime projectsMerged={projectsComplete} />
    </div>
  );
}

export default ProjectsCompletedAllTime;
