import type { ReactNode } from 'react';
import type { DataSource } from './dataSource';

// defines the structure of content for city-specific pages.
// if you wish to add more sections to the city content, extend this interface accordingly.
interface CityContent {
  intro: ReactNode;
  methodologyBikewayClasses: string;
  dataSources: {
    completedBikeLanes: DataSource[];
    highInjuryNetwork: DataSource[];
  };
  callToAction?: ReactNode;
}

export type { CityContent };
