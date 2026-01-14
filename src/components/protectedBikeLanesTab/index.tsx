import MilesCompletedSingleCity from './MilesCompletedSingleCity';
import MilesCompletedMultiCity from './MilesCompletedMultiCity';
import ProjectToggle from './ProjectToggle';

const DEFAULT_CITY = 'San Francisco';

function ProtectedBikeLanesTab() {
  return (
    <div className="flex flex-col gap-20">
      <MilesCompletedSingleCity city={DEFAULT_CITY} />

      <MilesCompletedMultiCity />

      <ProjectToggle />
    </div>
  );
}

export default ProtectedBikeLanesTab;
