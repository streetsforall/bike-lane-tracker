import MilesCompletedSingleCity from './milesCompletedSingleCity';
import MilesCompletedMultiCity from './milesCompletedMultiCity';
import ProjectToggle from './ProjectToggle';

import type { RawProjects, RawProjectSum } from '../../@types/rawProject';

function ProtectedBikeLanesTab({
  projects,
  completedMilesByYear,
}: {
  projects: RawProjects;
  completedMilesByYear: RawProjectSum[];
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
