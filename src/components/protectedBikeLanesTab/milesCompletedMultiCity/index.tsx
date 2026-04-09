import MilesCompletedMultiBarChart from './MilesCompletedMultiBarChart';

function MilesCompletedMultiCity() {
  return (
    <section>
      <div className="mb-6">
        <span className="text-2xl font-bold">Completed vs Peer Cities</span>
      </div>

      <div className="h-full">
        <MilesCompletedMultiBarChart />
      </div>
    </section>
  );
}

export default MilesCompletedMultiCity;
