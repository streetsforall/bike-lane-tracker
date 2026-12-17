import ConnectivityStatCell from './ConnectivityStatCell';
import ContentSection from '../shared/ContentSection';
import type { NetworkConnectivityStats } from '../../@types/networkConnectivity';

function NetworkConnectivityRow({
  connectivityData,
  hasGapData,
}: {
  connectivityData: NetworkConnectivityStats[];
  hasGapData: boolean;
}) {
  const byScenario = Object.fromEntries(
    connectivityData.map((stats) => [stats.scenario, stats]),
  );
  const { built, future, future_with_gaps_closed: gapsClosed } = byScenario;
  if (!built) return null;

  return (
    <ContentSection
      title="Network Connectivity"
      description={`Connectivity measures how many short trips (under ${built.maxTripMiles} miles) can be made on All Ages and Abilities infrastructure. A trip counts as connected if both ends are within 1/4 mile of the network and the network links them together.`}
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <ConnectivityStatCell label="Trips connected today" stats={built} />
        {future && (
          <ConnectivityStatCell
            label="Trips connected with pipeline projects"
            stats={future}
          />
        )}
        {hasGapData && gapsClosed && (
          <ConnectivityStatCell
            label="Trips connected if critical gaps are closed"
            stats={gapsClosed}
          />
        )}
      </div>
    </ContentSection>
  );
}

export default NetworkConnectivityRow;
