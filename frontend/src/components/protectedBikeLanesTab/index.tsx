import MilesCompletedSingleCity from './milesCompletedSingleCity';
import MilesCompletedMultiCity from './milesCompletedMultiCity';
import ProjectToggle from './ProjectToggle';

import type { MilesCompleted } from '../../@types/milesCompleted';
import type { Projects } from '../../@types/project';
import type { City } from '../../utils/constants';

function ProtectedBikeLanesTab({
  projects,
  selectedCity,
  milesCompletedTotals,
}: {
  projects: Projects;
  selectedCity: City;
  milesCompletedTotals: MilesCompleted[];
}) {
  return (
    <div className="flex flex-col gap-20">
      <MilesCompletedSingleCity
        selectedCity={selectedCity}
        milesCompletedTotals={milesCompletedTotals}
      />

      <MilesCompletedMultiCity milesCompletedTotals={milesCompletedTotals} />

      <ProjectToggle projects={projects} selectedCity={selectedCity} />
    </div>
  );
}

export default ProtectedBikeLanesTab;
