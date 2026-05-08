import MilesCompletedSingleCity from './milesCompletedSingleCity';
import MilesCompletedMultiCity from './milesCompletedMultiCity';
import ProjectToggle from './ProjectToggle';

import type { Projects, ProjectYearlySum } from '../../@types/project';

function ProtectedBikeLanesTab({
  projects,
  completedMilesByYear,
}: {
  projects: Projects;
  completedMilesByYear: ProjectYearlySum[];
}) {
  return (
    <div className="flex flex-col gap-20">
      <MilesCompletedSingleCity completedMilesByYear={completedMilesByYear} />

      <MilesCompletedMultiCity />

      <ProjectToggle projects={projects} />
    </div>
  );
}

export default ProtectedBikeLanesTab;
