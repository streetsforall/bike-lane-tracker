import type { ReactNode } from 'react';

export interface Legend {
  title: string;
  items: LegendItem[];
}

export interface LegendItem {
  symbol: ReactNode;
  label: string;
}
