import MilesCompletedSingleCity from './milesCompletedSingleCity';
import MilesCompletedMultiCity from './milesCompletedMultiCity';
import ProjectSection from './projectSection';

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
      <ProjectSection
        projects={projects}
        coverageGapsData={coverageGapsData}
        selectedCity={selectedCity}
      />

      <MilesCompletedSingleCity projects={projects} />

      <MilesCompletedMultiCity milesCompletedTotals={milesCompletedTotals} />
    </div>
  );
}

export default ProtectedBikeLanesTab;
