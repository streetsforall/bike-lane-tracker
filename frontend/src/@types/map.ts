import type { ReactNode } from 'react';

export interface Legend {
  title: string;
  items: LegendItem[];
  footerText?: string;
}

export interface LegendItem {
  symbol: ReactNode;
  label: string;
}

export type CoverageChoice = 'completed' | 'pipeline';
