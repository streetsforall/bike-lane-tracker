import { useEffect, useState } from 'react';

import { type Projects } from '../@types/project';

const DATA_FILE_PATH = '/data/protectedBikewaysAll.final.json';

const EMPTY_PROJECTS: Projects = {
  type: 'FeatureCollection',
  features: [],
};

export function useBikewayData() {
  const [bikewaySegmentData, setBikewaySegmentData] =
    useState<Projects>(EMPTY_PROJECTS);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [dataLoadError, setDataLoadError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadBikewayData = async () => {
      setIsDataLoading(true);
      setDataLoadError(null);

      try {
        const response = await fetch(DATA_FILE_PATH, {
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
            `Could not load bikeway data from ${DATA_FILE_PATH} (${String(error)}).`,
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
  }, []);

  return {
    bikewaySegmentData,
    isDataLoading,
    dataLoadError,
  };
}
