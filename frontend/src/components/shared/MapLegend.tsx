import type { LegendItem } from '../../@types/map';

function MapLegend({
  title,
  items,
  footerText,
  isActive,
  onToggle,
}: {
  title: string;
  items: LegendItem[];
  footerText?: string;
  isActive?: (item: LegendItem) => boolean;
  onToggle?: (item: LegendItem) => void;
}) {
  return (
    <div className="rounded-lg bg-white px-3 py-2 text-sm shadow">
      <span className="block text-xs text-gray">{title}</span>

      {items.length > 0 && (
        <ul
          // toggles: a wrapping row on small screens, a column over the map
          className={`mt-1 flex ${onToggle ? '-mx-1 flex-wrap gap-x-2 md:flex-col md:gap-0' : 'flex-col gap-2'}`}
        >
          {items.map((item, index) => (
            <li key={item.key ?? index} className="flex gap-2 items-center">
              {onToggle ? (
                <button
                  type="button"
                  aria-pressed={isActive?.(item) ?? true}
                  onClick={() => onToggle(item)}
                  className={`flex cursor-pointer items-center gap-2 rounded px-1 py-1.5 text-left hover:bg-gray-light/40 md:w-full md:py-1 ${
                    (isActive?.(item) ?? true) ? '' : 'opacity-35'
                  }`}
                >
                  {item.symbol}
                  {item.label}
                </button>
              ) : (
                <>
                  {item.symbol}
                  {item.label}
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {footerText && (
        <span className="block mt-1 text-gray text-xs">{footerText}</span>
      )}
    </div>
  );
}

export default MapLegend;
