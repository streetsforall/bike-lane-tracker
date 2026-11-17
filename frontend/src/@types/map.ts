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
  symbol: ReactNode;
  label: string;
}

type CoverageChoice =
  | 'completed'
  | 'pipeline'
  | 'popDensity'
  | 'builtConnectivity'
  | 'plannedConnectivity'
  | 'gapsClosedConnectivity';

type CoverageSelection = CoverageChoice | null;

interface CoverageLayerConfig {
  legend: Legend;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
  // Defaults to COVERAGE_FILL_OPACITY
  fillOpacity?: number;
}

type NetworkLayerKey = 'completed' | 'pipeline' | 'gap' | 'highInjuryNetwork';

export type {
  Legend,
  LegendItem,
  CoverageChoice,
  CoverageSelection,
  CoverageLayerConfig,
  NetworkLayerKey,
};
