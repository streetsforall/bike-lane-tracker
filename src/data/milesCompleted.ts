import type { MilesCompleted } from '../@types/milesCompleted';
const DEFAULT_CITY = import.meta.env.VITE_DEFAULT_CITY;

export const milesCompletedDummyData: MilesCompleted[] = [
  {
    year: 2021,
    city: DEFAULT_CITY,
    miles: 9.9,
  },
  {
    year: 2022,
    city: DEFAULT_CITY,
    miles: 13.1,
  },
  {
    year: 2023,
    city: DEFAULT_CITY,
    miles: 11.7,
  },
  {
    year: 2024,
    city: DEFAULT_CITY,
    miles: 12.1,
  },
  {
    year: 2025,
    city: DEFAULT_CITY,
    miles: 4.3,
  },
  {
    year: 2023,
    city: 'Austin',
    miles: 9.9,
  },
  {
    year: 2024,
    city: 'Austin',
    miles: 11.6,
  },
  {
    year: 2025,
    city: 'Austin',
    miles: 12.3,
  },
  {
    year: 2023,
    city: 'Seattle',
    miles: 11.3,
  },
  {
    year: 2024,
    city: 'Seattle',
    miles: 12.2,
  },
  {
    year: 2025,
    city: 'Seattle',
    miles: 8.4,
  },
];
