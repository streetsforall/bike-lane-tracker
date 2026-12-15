import type { NetworkConnectivityStats } from '../../@types/networkConnectivity';

function ConnectivityStatCell({
  label,
  stats,
}: {
  label: string;
  stats: NetworkConnectivityStats;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center rounded-lg border border-gray-light bg-white p-4 text-center">
      <span className="leading-tight sm:text-lg">{label}</span>
      <span className="leading-tight font-bold text-2xl sm:text-3xl">
        {(stats.tripConnectivity * 100).toFixed(1)}%
      </span>
      {/* <span className="leading-tight text-lg text-gray">
        Network split into {stats.islandCount} disconnected pieces
      </span> */}
    </div>
  );
}

export default ConnectivityStatCell;
