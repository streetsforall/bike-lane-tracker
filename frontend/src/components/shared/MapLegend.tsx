import type { LegendItem } from '../../@types/map';

function MapLegend({
  title,
  items,
  footerText,
  position = 'left',
}: {
  title: string;
  items: LegendItem[];
  footerText?: string;
  position?: 'left' | 'right';
}) {
  return (
    <div
      className={`absolute ${position === 'left' ? 'left-4' : 'right-4'} bottom-4 z-10 bg-white p-2 text-sm rounded-lg`}
    >
      <span className="block mb-1 text-gray">{title}</span>

      <ul className="flex flex-col gap-3 p-2">
        {items.map((item, index) => (
          <li key={index} className="flex gap-2 items-center">
            {item.symbol}
            {item.label}
          </li>
        ))}
      </ul>

      {footerText && (
        <span className="block mt-1 text-gray text-xs">{footerText}</span>
      )}
    </div>
  );
}

export default MapLegend;
