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
    <div className="bg-white p-2 text-sm rounded-lg shadow">
      <span className="block mb-1 text-gray">{title}</span>

      {items.length > 0 && (
        <ul
          className={`flex flex-col p-2 ${onToggle ? 'gap-1 -mx-1' : 'gap-3'}`}
        >
          {items.map((item, index) => (
            <li key={item.key ?? index} className="flex gap-2 items-center">
              {onToggle ? (
                <button
                  type="button"
                  aria-pressed={isActive?.(item) ?? true}
                  onClick={() => onToggle(item)}
                  className={`flex w-full cursor-pointer gap-2 items-center rounded px-1 py-1 text-left hover:bg-gray-light/40 ${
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
