import type { ReactNode } from 'react';

interface Legend {
  title: string;
  items: LegendItem[];
  footerText?: string;
}

interface LegendItem {
  /** Identifies the item when the legend is interactive (e.g. a layer key or status) */
  key?: string;
  symbol: ReactNode;
  label: string;
}

// Independently toggle-able coverage fill layers. Density draws beneath the
// Completed/Pipeline layers, which each only paint their own cells.
type CoverageLayerKey = 'completed' | 'pipeline' | 'density';

type NetworkLayerKey = 'completed' | 'pipeline' | 'gap' | 'highInjuryNetwork';

export type { Legend, LegendItem, CoverageLayerKey, NetworkLayerKey };
