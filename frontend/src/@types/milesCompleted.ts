interface MilesCompleted {
  city: string;
  completionYear: number;
  laneMiles: number;
  laneMilesPer100kPopulation: number;
  updatedAt: string;
}

type MilesCompletedMetric = 'laneMiles' | 'laneMilesPer100kPopulation';

export type { MilesCompleted, MilesCompletedMetric };
