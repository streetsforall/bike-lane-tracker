import type { LayerId } from './ProjectCoverageMap';

const OPTIONS: { value: LayerId; label: string }[] = [
  { value: 'projects', label: 'Projects' },
  { value: 'coverage', label: 'Coverage' },
];

function LayerToggle({
  active,
  onChange,
}: {
  active: LayerId;
  onChange: (layer: LayerId) => void;
}) {
  return (
    <div className="absolute left-4 top-4 z-10 flex overflow-hidden rounded-lg border border-gray-light bg-white text-sm shadow">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`cursor-pointer px-3 py-2 leading-tight not-first:border-l not-first:border-gray-light ${
            active === option.value
              ? 'bg-orange-light text-gray-dark'
              : 'text-gray'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default LayerToggle;
