import type { ReactNode } from 'react';

interface Legend {
  title: string;
  items: LegendItem[];
  footerText?: string;
}

interface LegendItem {
  symbol: ReactNode;
  label: string;
}

type CoverageChoice = 'completed' | 'pipeline' | 'popDensity';

type CoverageSelection = CoverageChoice | null;

type NetworkLayerKey = 'completed' | 'pipeline' | 'gap' | 'highInjuryNetwork';

export type {
  Legend,
  LegendItem,
  CoverageChoice,
  CoverageSelection,
  NetworkLayerKey,
};
