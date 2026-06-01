import { useEffect, useState } from 'react';

import { type Projects } from '../@types/project';
import { type City } from '../utils/constants';

const CITY_DATA_FILE_PATHS: Record<City, string> = {
  'Los Angeles': '/data/protectedBikewaysLosAngeles.final.json',
  'San Francisco': '/data/protectedBikewaysSanFrancisco.final.json',
};

const EMPTY_PROJECTS: Projects = {
  type: 'FeatureCollection',
  features: [],
};

export function useBikewayData(selectedCity: City) {
  const [bikewaySegmentData, setBikewaySegmentData] =
    useState<Projects>(EMPTY_PROJECTS);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [dataLoadError, setDataLoadError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const dataFilePath = CITY_DATA_FILE_PATHS[selectedCity];

    const loadBikewayData = async () => {
      setIsDataLoading(true);
      setDataLoadError(null);

      try {
        const response = await fetch(dataFilePath, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = (await response.json()) as Projects;
        if (!controller.signal.aborted) {
          setBikewaySegmentData(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setDataLoadError(
            `Could not load bikeway data from ${dataFilePath} (${String(error)}).`,
          );
          setBikewaySegmentData(EMPTY_PROJECTS);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsDataLoading(false);
        }
      }
    };

    void loadBikewayData();

    return () => {
      controller.abort();
    };
  }, [selectedCity]);

  return {
    bikewaySegmentData,
    isDataLoading,
    dataLoadError,
  };
}
