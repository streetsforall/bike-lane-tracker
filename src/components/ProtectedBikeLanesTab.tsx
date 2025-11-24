import MilesCompletedSingleCity from './MilesCompletedSingleCity';
import MilesCompletedMultiCity from './MilesCompletedMultiCity';
import ProjectToggle from './ProjectToggle';

function ProtectedBikeLanesTab() {
  return (
    <div className="flex flex-col gap-20">
      <MilesCompletedSingleCity />

      <MilesCompletedMultiCity />

      <ProjectToggle />
    </div>
  );
}

export default ProtectedBikeLanesTab;
