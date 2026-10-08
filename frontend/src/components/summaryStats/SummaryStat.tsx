import type { ReactNode } from 'react';

function SummaryStat({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: string;
  title: ReactNode;
  subtitle: ReactNode;
  children: ReactNode;
}) {
  return (
    // spans the parent grid's three rows (title, subtitle, value) via subgrid,
    // so those rows line up across stats regardless of content height
    <div className="row-span-3 grid grid-cols-[1fr_3fr] grid-rows-subgrid gap-8">
      <div className="flex justify-end">
        <img src={icon} className="row-span-3 h-auto max-h-24 self-center" />
      </div>
      <div>
        <h3 className="font-bold text-xl leading-tight mb-1">{title}</h3>
        <div className="text-gray leading-tight">{subtitle}</div>
        <div className="mt-4 min-w-0">{children}</div>
      </div>
    </div>
  );
}

export default SummaryStat;
