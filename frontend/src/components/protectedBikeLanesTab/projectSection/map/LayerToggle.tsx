import type { CoverageChoice } from '../../../../@types/map';

function LayerToggle({
  completedOn,
  pipelineOn,
  coverageOn,
  coverageChoice,
  highInjuryNetworkOn,
  onToggleCompleted,
  onTogglePipeline,
  onToggleCoverage,
  onCoverageChoiceChange,
  onToggleHighInjuryNetwork,
}: {
  completedOn: boolean;
  pipelineOn: boolean;
  coverageOn: boolean;
  coverageChoice: CoverageChoice;
  highInjuryNetworkOn: boolean;
  onToggleCompleted: () => void;
  onTogglePipeline: () => void;
  onToggleCoverage: () => void;
  onCoverageChoiceChange: (choice: CoverageChoice) => void;
  onToggleHighInjuryNetwork: () => void;
}) {
  return (
    <div className="absolute left-4 top-4 z-10 flex flex-col gap-2">
      <div className="flex overflow-hidden rounded-lg border border-gray-light bg-white text-sm shadow">
        <button
          type="button"
          aria-pressed={completedOn}
          onClick={onToggleCompleted}
          className={`cursor-pointer px-3 py-2 leading-tight not-first:border-l not-first:border-gray-light ${
            completedOn ? 'bg-orange-light text-gray-dark' : 'text-gray'
          }`}
        >
          Completed
        </button>
        <button
          type="button"
          aria-pressed={pipelineOn}
          onClick={onTogglePipeline}
          className={`cursor-pointer px-3 py-2 leading-tight not-first:border-l not-first:border-gray-light ${
            pipelineOn ? 'bg-orange-light text-gray-dark' : 'text-gray'
          }`}
        >
          Pipeline
        </button>
        <button
          type="button"
          aria-pressed={coverageOn}
          onClick={onToggleCoverage}
          className={`cursor-pointer px-3 py-2 leading-tight not-first:border-l not-first:border-gray-light ${
            coverageOn ? 'bg-orange-light text-gray-dark' : 'text-gray'
          }`}
        >
          Coverage
        </button>
        <button
          type="button"
          aria-pressed={highInjuryNetworkOn}
          onClick={onToggleHighInjuryNetwork}
          className={`cursor-pointer px-3 py-2 leading-tight not-first:border-l not-first:border-gray-light ${
            highInjuryNetworkOn ? 'bg-orange-light text-gray-dark' : 'text-gray'
          }`}
        >
          High Injury Network
        </button>
      </div>

      {coverageOn && (
        <div
          role="radiogroup"
          aria-label="Coverage layer"
          className="flex self-start overflow-hidden rounded-lg border border-gray-light bg-white text-sm shadow"
        >
          <button
            type="button"
            role="radio"
            aria-checked={coverageChoice === 'completed'}
            onClick={() => onCoverageChoiceChange('completed')}
            className={`cursor-pointer px-3 py-2 leading-tight not-first:border-l not-first:border-gray-light ${
              coverageChoice === 'completed'
                ? 'bg-orange-light text-gray-dark'
                : 'text-gray'
            }`}
          >
            Completed
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={coverageChoice === 'pipeline'}
            onClick={() => onCoverageChoiceChange('pipeline')}
            className={`cursor-pointer px-3 py-2 leading-tight not-first:border-l not-first:border-gray-light ${
              coverageChoice === 'pipeline'
                ? 'bg-orange-light text-gray-dark'
                : 'text-gray'
            }`}
          >
            Pipeline
          </button>
        </div>
      )}
    </div>
  );
}

export default LayerToggle;
