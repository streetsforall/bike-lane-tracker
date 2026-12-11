import type { ReactNode } from 'react';
import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';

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

// Connectivity views: the built network, the pipeline network, or the
// pipeline network with every critical gap closed. They paint every tract,
// so at most one is shown at a time.
type ConnectivityLayerKey = 'built' | 'planned' | 'gapsClosed';

interface ConnectivityLayerConfig {
  legend: Legend;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
  fillOpacity: number;
}

type NetworkLayerKey = 'completed' | 'pipeline' | 'gap' | 'highInjuryNetwork';

export type {
  Legend,
  LegendItem,
  CoverageLayerKey,
  ConnectivityLayerKey,
  ConnectivityLayerConfig,
  NetworkLayerKey,
};
