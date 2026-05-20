import { useMemo, useState, type ReactNode } from 'react';
import { type City, DEFAULT_CITY } from '../utils/constants';
import { CityContext } from './cityContext';

function CityProvider({ children }: { children: ReactNode }) {
  const [selectedCity, setSelectedCity] = useState<City>(DEFAULT_CITY);

  // Memoize context value so consumers only rerender when city changes.
  const value = useMemo(
    () => ({ selectedCity, setSelectedCity }),
    [selectedCity],
  );

  return <CityContext.Provider value={value}>{children}</CityContext.Provider>;
}

export { CityProvider };
