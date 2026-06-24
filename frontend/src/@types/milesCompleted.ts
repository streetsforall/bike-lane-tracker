export interface MilesCompleted {
  city: string;
  completion_year: number;
  lane_miles: number;
  lane_miles_per_100k_population: number;
  source_updated_at: string;
}

export type MilesCompletedMetric =
  | 'lane_miles'
  | 'lane_miles_per_100k_population';
