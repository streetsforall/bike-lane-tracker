import type { LegendItem } from '../@types/map';

function MapLegend({ title, items }: { title: string; items: LegendItem[] }) {
  return (
    <div className="absolute left-4 bottom-4 z-10 bg-white p-2 text-sm rounded-lg">
      <span className="block mb-1 text-gray">{title}</span>

      <ul className="flex flex-col gap-3 p-2">
        {items.map((item, index) => (
          <li key={index} className="flex gap-2 items-center">
            {item.symbol}
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MapLegend;
