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
    // small screens: subgrids the parent's columns, so every stat shares the
    // same icon column width.
    // lg: spans the parent grid's three rows (title, value, subtitle) via
    // subgrid, so those rows line up across stats regardless of content height
    <div className="col-span-2 grid grid-cols-subgrid gap-x-6 lg:col-span-1 lg:row-span-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:grid-rows-subgrid">
      <img
        src={icon}
        className="row-span-3 h-18 self-center justify-self-center lg:h-30 lg:justify-self-auto"
      />
      <h3 className="font-bold text-xl leading-tight">{title}</h3>
      <div className="mt-2 min-w-0">{children}</div>
      <span className="mt-1 text-gray text-sm leading-tight">{subtitle}</span>
    </div>
  );
}

export default SummaryStat;
