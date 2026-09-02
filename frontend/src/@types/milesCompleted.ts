export interface MilesCompleted {
  city: string;
  completionYear: number;
  laneMiles: number;
  laneMilesPer100kPopulation: number;
  updatedAt: string;
}

export type MilesCompletedMetric = 'laneMiles' | 'laneMilesPer100kPopulation';
