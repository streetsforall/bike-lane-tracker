import MilesCompletedSingleCity from './milesCompletedSingleCity';
import MilesCompletedMultiCity from './milesCompletedMultiCity';
import ProjectToggle from './ProjectToggle';

import type { MilesCompleted } from '../../@types/milesCompleted';
import type { Projects } from '../../@types/project';
import type { CoverageGaps } from '../../@types/coverageGap';
import type { City } from '../../utils/constants';

function ProtectedBikeLanesTab({
  projects,
  coverageGapsData,
  selectedCity,
  milesCompletedTotals,
}: {
  projects: Projects;
  coverageGapsData: CoverageGaps;
  selectedCity: City;
  milesCompletedTotals: MilesCompleted[];
}) {
  return (
    <div className="flex flex-col gap-20">
      <MilesCompletedSingleCity
        selectedCity={selectedCity}
        milesCompletedTotals={milesCompletedTotals}
      />

      <ProjectToggle
        projects={projects}
        coverageGapsData={coverageGapsData}
        selectedCity={selectedCity}
      />

      <MilesCompletedMultiCity milesCompletedTotals={milesCompletedTotals} />
    </div>
  );
}

export default ProtectedBikeLanesTab;
