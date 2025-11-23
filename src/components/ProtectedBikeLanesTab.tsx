import MilesCompletedSingleCity from './MilesCompletedSingleCity';
import ProjectToggle from './ProjectToggle';

function ProtectedBikeLanesTab() {
  return (
    <div className="flex flex-col gap-20">
      <MilesCompletedSingleCity />

      <ProjectToggle />
    </div>
  );
}

export default ProtectedBikeLanesTab;
