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
    <div className="grid py-4 lg:row-span-3 lg:grid-rows-subgrid lg:py-0">
      <h2 className="font-bold text-lg leading-tight sm:text-xl">{title} </h2>
      <div className="mt-2 min-w-0">
        {children}
        <span className="ml-4 font-bold text-gray">{percent}</span>
      </div>
      <span className="mt-1 text-gray text leading-tight">{subtitle}</span>
    </div>
  );
}

export default SummaryStat;
