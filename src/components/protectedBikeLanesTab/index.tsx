import MilesCompletedSingleCity from './milesCompletedSingleCity';
import MilesCompletedMultiCity from './milesCompletedMultiCity';
import ProjectToggle from './ProjectToggle';

import type { RawProjectSum } from '../../@types/rawProject';

function ProtectedBikeLanesTab({
  completedMilesPerYear,
}: {
  completedMilesPerYear: RawProjectSum[];
}) {
  return (
    <div className="flex flex-col gap-20">
      <MilesCompletedSingleCity completedMilesPerYear={completedMilesPerYear} />

      <MilesCompletedMultiCity />

      <ProjectToggle />
    </div>
  );
}

export default ProtectedBikeLanesTab;
