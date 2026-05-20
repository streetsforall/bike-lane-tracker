import { createContext } from 'react';
import { type City } from '../utils/constants';

type CityContextValue = {
  selectedCity: City;
  setSelectedCity: (city: City) => void;
};

const CityContext = createContext<CityContextValue | undefined>(undefined);

export { CityContext };
export type { CityContextValue };
