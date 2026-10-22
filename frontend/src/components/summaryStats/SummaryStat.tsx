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
    // spans the parent grid's three rows (title, value, subtitle) via subgrid,
    // so those rows line up across stats regardless of content height
    <div className="row-span-3 grid grid-cols-[auto_minmax(0,1fr)] grid-rows-subgrid gap-x-6">
      <img src={icon} className="row-span-3 h-30 self-center" />
      <h3 className="font-bold text-xl leading-tight">{title}</h3>
      <div className="mt-2 min-w-0">{children}</div>
      <span className="mt-1 text-gray text-sm leading-tight">{subtitle}</span>
    </div>
  );
}

export default SummaryStat;
