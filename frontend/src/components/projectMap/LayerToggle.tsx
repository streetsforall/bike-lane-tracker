import type {
  CoverageChoice,
  CoverageSelection,
  NetworkLayerKey,
} from '../../@types/map';

const NETWORK_LAYERS: { key: NetworkLayerKey; label: string }[] = [
  { key: 'completed', label: 'Completed' },
  { key: 'pipeline', label: 'Pipeline' },
  { key: 'gap', label: 'Critical Gap' },
  { key: 'highInjuryNetwork', label: 'High Injury' },
];

const COVERAGE_LAYERS: { key: CoverageChoice; label: string }[] = [
  { key: 'completed', label: 'Completed' },
  { key: 'pipeline', label: 'Pipeline' },
  { key: 'popDensity', label: 'Density' },
];

const CONNECTIVITY_LAYERS: { key: CoverageChoice; label: string }[] = [
  { key: 'builtConnectivity', label: 'Built' },
  { key: 'plannedConnectivity', label: 'Pipeline' },
  { key: 'gapsClosedConnectivity', label: 'Gaps Closed' },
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
    // small screens: title stacks above full-width, equal-width buttons
    <div className="flex flex-col gap-1 rounded-lg bg-white/80 px-2 py-1 shadow backdrop-blur-sm md:flex-row md:items-center md:gap-2">
      <span className="shrink-0 whitespace-nowrap text-xs text-gray md:w-20 md:text-center">
        {title}
      </span>
      <div
        role="group"
        aria-label={title}
        className="flex w-full overflow-hidden rounded-lg border border-gray-light bg-white text-xs sm:text-sm md:w-auto"
      >
        {options.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={isActive(key)}
            onClick={() => onSelect(key)}
            className={`flex-1 cursor-pointer px-1 py-2 leading-tight not-first:border-l not-first:border-gray-light md:w-24 md:flex-none md:shrink-0 md:whitespace-nowrap md:px-2 ${
              isActive(key) ? 'bg-orange-light text-gray-dark' : 'text-gray'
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
  coverageChoice,
  onCoverageChoiceChange,
}: {
  networkLayers: Record<NetworkLayerKey, boolean>;
  onToggleNetworkLayer: (key: NetworkLayerKey) => void;
  hasGapData: boolean;
  coverageChoice: CoverageSelection;
  onCoverageChoiceChange: (choice: CoverageSelection) => void;
}) {
  const networkLayerOptions = hasGapData
    ? NETWORK_LAYERS
    : NETWORK_LAYERS.filter((layer) => layer.key !== 'gap');
  const connectivityLayerOptions = hasGapData
    ? CONNECTIVITY_LAYERS
    : CONNECTIVITY_LAYERS.filter(
        (layer) => layer.key !== 'gapsClosedConnectivity',
      );

  return (
    <div className="flex flex-col gap-2 md:absolute md:left-4 md:top-4 md:z-10 md:items-start">
      <ToggleRow
        title="Network"
        options={networkLayerOptions}
        isActive={(key) => networkLayers[key]}
        onSelect={onToggleNetworkLayer}
      />
      <ToggleRow
        title="Coverage"
        options={COVERAGE_LAYERS}
        isActive={(key) => coverageChoice === key}
        onSelect={(key) =>
          onCoverageChoiceChange(coverageChoice === key ? null : key)
        }
      />
      <ToggleRow
        title="Connectivity"
        options={connectivityLayerOptions}
        isActive={(key) => coverageChoice === key}
        onSelect={(key) =>
          onCoverageChoiceChange(coverageChoice === key ? null : key)
        }
      />
    </div>
  );
}

export default LayerToggle;
