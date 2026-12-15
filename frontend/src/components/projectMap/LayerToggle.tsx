import type {
  ConnectivityLayerKey,
  CoverageLayerKey,
  NetworkLayerKey,
} from '../../@types/map';

const NETWORK_LAYERS: { key: NetworkLayerKey; label: string }[] = [
  { key: 'completed', label: 'Completed' },
  { key: 'pipeline', label: 'Pipeline' },
  { key: 'gap', label: 'Critical Gap' },
  { key: 'highInjuryNetwork', label: 'High Injury' },
];

const COVERAGE_LAYERS: { key: CoverageLayerKey; label: string }[] = [
  { key: 'completed', label: 'Completed' },
  { key: 'pipeline', label: 'Pipeline' },
  { key: 'density', label: 'Density' },
];

const CONNECTIVITY_LAYERS: { key: ConnectivityLayerKey; label: string }[] = [
  { key: 'built', label: 'Built' },
  { key: 'planned', label: 'Pipeline' },
  { key: 'gapsClosed', label: 'Gaps Closed' },
];

function ToggleRow<Key extends string>({
  title,
  options,
  isActive,
  onSelect,
}: {
  title: string;
  options: { key: Key; label: string }[];
  isActive: (key: Key) => boolean;
  onSelect: (key: Key) => void;
}) {
  return (
    // phones: title stacks above full-width, equal-width buttons, which don't
    // fit beside it; sm+: title on the left
    <div className="flex flex-col gap-1 rounded-lg bg-white/80 px-2 py-1 shadow backdrop-blur-sm sm:flex-row sm:items-center sm:gap-2">
      <span className="shrink-0 whitespace-nowrap text-xs text-gray sm:w-20 sm:text-center">
        {title}
      </span>
      <div
        role="group"
        aria-label={title}
        className="flex w-full overflow-hidden rounded-lg border border-gray-9 bg-white text-xs sm:w-auto sm:text-sm"
      >
        {options.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={isActive(key)}
            onClick={() => onSelect(key)}
            className={`flex-1 cursor-pointer px-1 py-2.5 leading-tight md:py-2 not-first:border-l not-first:border-gray-9 md:w-24 md:flex-none md:shrink-0 md:whitespace-nowrap md:px-2 ${
              isActive(key) ? 'bg-gray-light text-gray-dark' : 'text-gray'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function LayerToggle({
  networkLayers,
  onToggleNetworkLayer,
  hasGapData,
  coverageLayers,
  onToggleCoverageLayer,
  connectivityLayer,
  onConnectivityLayerChange,
}: {
  networkLayers: Record<NetworkLayerKey, boolean>;
  onToggleNetworkLayer: (key: NetworkLayerKey) => void;
  hasGapData: boolean;
  coverageLayers: Record<CoverageLayerKey, boolean>;
  onToggleCoverageLayer: (key: CoverageLayerKey) => void;
  connectivityLayer: ConnectivityLayerKey | null;
  onConnectivityLayerChange: (key: ConnectivityLayerKey | null) => void;
}) {
  const networkLayerOptions = hasGapData
    ? NETWORK_LAYERS
    : NETWORK_LAYERS.filter((layer) => layer.key !== 'gap');
  const connectivityLayerOptions = hasGapData
    ? CONNECTIVITY_LAYERS
    : CONNECTIVITY_LAYERS.filter((layer) => layer.key !== 'gapsClosed');

  return (
    <div className="flex flex-col gap-1.5 md:absolute md:gap-2 md:left-4 md:top-4 md:z-10 md:items-start">
      <ToggleRow
        title="Network"
        options={networkLayerOptions}
        isActive={(key) => networkLayers[key]}
        onSelect={onToggleNetworkLayer}
      />
      <ToggleRow
        title="Coverage"
        options={COVERAGE_LAYERS}
        isActive={(key) => coverageLayers[key]}
        onSelect={onToggleCoverageLayer}
      />
      <ToggleRow
        title="Connectivity"
        options={connectivityLayerOptions}
        isActive={(key) => connectivityLayer === key}
        onSelect={(key) =>
          onConnectivityLayerChange(connectivityLayer === key ? null : key)
        }
      />
    </div>
  );
}

export default LayerToggle;
