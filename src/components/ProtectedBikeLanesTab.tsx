import MilesCompletedSingleCity from './MilesCompletedSingleCity';
import MilesCompletedPeerCity from './MilesCompletedPeerCity';
import ProjectToggle from './ProjectToggle';

function ProtectedBikeLanesTab() {
  return (
    <div className="flex flex-col gap-20">
      <MilesCompletedSingleCity />

      <MilesCompletedPeerCity />

      <ProjectToggle />
    </div>
  );
}

export default ProtectedBikeLanesTab;
