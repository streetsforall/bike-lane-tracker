import type { ReactNode } from 'react';

function SummaryStat({
  title,
  percent,
  subtitle,
  children,
}: {
  title: ReactNode;
  percent: ReactNode;
  subtitle: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid lg:row-span-3 lg:grid-rows-subgrid">
      <h3 className="font-bold text-xl leading-tight">{title} </h3>
      <div className="mt-2 min-w-0">
        {children}
        <span className="ml-4 font-bold text-gray">{percent}</span>
      </div>
      <span className="mt-1 text-gray text-sm leading-tight">{subtitle}</span>
    </div>
  );
}

export default SummaryStat;
