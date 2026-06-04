import MilesCompletedSingleCity from './milesCompletedSingleCity';
import MilesCompletedMultiCity from './milesCompletedMultiCity';
import ProjectToggle from './ProjectToggle';

import type { Projects, ProjectYearlySum } from '../../@types/project';
import type { City } from '../../utils/constants';

function ProtectedBikeLanesTab({
  projects,
  completedMilesByYear,
  selectedCity,
}: {
  projects: Projects;
  completedMilesByYear: ProjectYearlySum[];
  selectedCity: City;
}) {
  return (
    <div className="flex flex-col gap-20">
      <MilesCompletedSingleCity completedMilesByYear={completedMilesByYear} />

      <MilesCompletedMultiCity />

      <ProjectToggle projects={projects} selectedCity={selectedCity} />
    </div>
  );
}

export default ProtectedBikeLanesTab;
