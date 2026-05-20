import ProjectMapCompletedAllTime from './ProjectMapCompletedAllTime';
import ProjectTableCompletedAllTime from './ProjectTableCompletedAllTime';
import { STATUS_LABELS, type Project } from '../../../@types/project';
import type { City } from '../../../utils/constants';

function ProjectsCompletedAllTime({
  projectsMerged,
  selectedCity,
}: {
  projectsMerged: Project[];
  selectedCity: City;
}) {
  const projectsMergedCompleted = projectsMerged.filter((feature) => {
    const status = STATUS_LABELS[feature.properties?.status];
    return status === STATUS_LABELS.complete;
  });

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCompletedAllTime
        projectsMergedCompleted={projectsMergedCompleted}
        selectedCity={selectedCity}
      />
      <ProjectTableCompletedAllTime
        projectsMergedCompleted={projectsMergedCompleted}
      />
    </div>
  );
}

export default ProjectsCompletedAllTime;
