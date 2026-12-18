import { COLORS } from '../../utils/constants';

/**
 * Row of buttons that show or hide a chart's series, with a color swatch for each.
 * Always keeps at least one series visible so the chart is never empty.
 * @param {string} label Accessible name for the button group
 * @param {object[]} options The series, in display order, each with an optional value to show
 * @param {Set} visibleKeys Keys of the series currently shown
 * @param {Function} onChange Called with the new set of visible keys
 */
function SeriesToggle<Key extends string>({
  label,
  options,
  visibleKeys,
  onChange,
}: {
  label: string;
  options: { key: Key; label: string; color: string; value?: string }[];
  visibleKeys: Set<Key>;
  onChange: (visibleKeys: Set<Key>) => void;
}) {
  function toggle(key: Key) {
    const next = new Set(visibleKeys);
    if (!next.has(key)) {
      next.add(key);
    } else if (next.size > 1) {
      next.delete(key);
    }
    onChange(next);
  }

  // Phones get 2 columns. Wider screens below lg (landscape phones, portrait
  // tablets) get up to 3, spread evenly over the rows: 5 options → 3 + 2,
  // 4 → 2 + 2
  const wideColumns = Math.ceil(options.length / Math.ceil(options.length / 3));
  const wideGridClass = wideColumns === 3 ? 'sm:grid-cols-3' : '';

  // grid cells left empty after the last button, which would otherwise show
  // the divider color
  const phoneEmptyCells = options.length % 2;
  const wideEmptyCells =
    wideColumns === 3 ? (3 - (options.length % 3)) % 3 : phoneEmptyCells;

  return (
    <div
      role="group"
      aria-label={label}
      // the gaps show the background through as divider lines. lg screens use
      // one row, which still wraps if it doesn't fit; buttons grow to fill
      // each wrapped line so no divider color shows
      className={`grid w-max max-w-full grid-cols-2 gap-px overflow-hidden rounded-lg border border-gray-9 bg-gray-9 text-xs md:text-sm lg:flex lg:flex-wrap ${wideGridClass}`}
    >
      {options.map((option) => {
        const isActive = visibleKeys.has(option.key);
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => toggle(option.key)}
            // matches the map's LayerToggle buttons, plus a color swatch
            className={`flex cursor-pointer items-center justify-center gap-1.5 px-2 py-2.5 leading-tight sm:py-2 lg:grow lg:whitespace-nowrap ${
              isActive ? 'bg-gray-light text-gray-dark' : 'bg-white text-gray'
            }`}
          >
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-sm"
              style={{
                backgroundColor: isActive ? option.color : COLORS.GRAY_LIGHT,
              }}
            />
            {option.label}
            {option.value && (
              <span className="whitespace-nowrap font-bold">
                {option.value}
              </span>
            )}
          </button>
        );
      })}
      {Array.from(
        { length: Math.max(phoneEmptyCells, wideEmptyCells) },
        (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={`bg-white lg:hidden ${
              index < phoneEmptyCells ? '' : 'max-sm:hidden'
            } ${index < wideEmptyCells ? '' : 'sm:hidden'}`}
          />
        ),
      )}
    </div>
  );
}

export default SeriesToggle;
