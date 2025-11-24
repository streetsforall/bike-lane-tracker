import MilesCompletedMultiBarChart from './MilesCompletedMultiBarChart';

export default function MilesCompletedSingleCity() {
  return (
    <section>
      <div className="mb-6">
        <span className="text-2xl font-bold">Completed vs Peer Cities</span>
      </div>

      <div className="h-64">
        <MilesCompletedMultiBarChart />
      </div>
    </section>
  );
}
