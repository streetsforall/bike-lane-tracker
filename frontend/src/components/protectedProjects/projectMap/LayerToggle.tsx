import type {
  CoverageChoice,
  CoverageSelection,
  NetworkLayerKey,
} from '../../../@types/map';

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
    <div className="flex items-center gap-2 rounded-[0.75rem] bg-white/80 px-1 py-1 shadow backdrop-blur-sm">
      <span className="w-20 shrink-0 whitespace-nowrap text-center text-sm  text-gray">
        {title}
      </span>
      <div
        role="group"
        aria-label={title}
        className="flex overflow-hidden rounded-lg border border-gray-light bg-white text-sm"
      >
        {options.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={isActive(key)}
            onClick={() => onSelect(key)}
            className={`w-24 shrink-0  cursor-pointer whitespace-nowrap px-2 py-2 leading-tight not-first:border-l not-first:border-gray-light ${
              isActive(key)
                ? 'bg-orange-light text-orange '
                : 'text-gray-dark bg-transparent'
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

  return (
    <div className="absolute left-4 top-4 z-10 flex flex-col items-start gap-2">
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
    </div>
  );
}

export default LayerToggle;
