import * as Tabs from '@radix-ui/react-tabs';
import { Icon } from '@iconify/react';
import { useState } from 'react';

import '@fontsource-variable/inter';
import './App.css';
import sfaLogo from './assets/sfa-logo.png';
import bikerIcon from './assets/biker-icon.png';
import networkIcon from './assets/network-icon.png';
import BikeNetworkCoverageTab from './components/bikeNetworkCoverageTab';
import ProtectedBikeLanesTab from './components/protectedBikeLanesTab';
import { useBikewayData } from './hooks/useBikewayData';
import {
  STATUS_LABELS,
  type Projects,
  type ProjectYearlySum,
} from './@types/project';
import {
  CITY_MAP,
  DEFAULT_CITY,
  DEFAULT_YEAR,
  type City,
} from './utils/constants';

/**
 * This function accumulates all bike segment data by completion year, returning
 * an array of {year, lane_miles} objects representing the total miles completed each year
 *
 * @param bikewaySegments The bike segment data to process
 * @returns An array of objects with year and lane_miles properties
 */
function getCompletedMilesByYear(
  bikewaySegments: Projects,
): ProjectYearlySum[] {
  const sumByYear = bikewaySegments.features.reduce(
    (acc: Record<number, number>, project) => {
      const year = project.properties.completion_year;
      const miles = project.properties.lane_miles;

      // filter only include completed projects with a valid completion year
      if (
        year !== null &&
        STATUS_LABELS[project.properties.status] === STATUS_LABELS.complete
      ) {
        acc[year] = (acc[year] || 0) + miles;
      }

      return acc;
    },
    {},
  );

  return Object.entries(sumByYear).map(([year, lane_miles]) => ({
    year: parseInt(year),
    lane_miles,
  }));
}

/**
 * This function filters the full set of bike segment data to just the projects
 * for a given city, based on the `city` property in each segment's properties
 *
 * @param projects - all bikeway segments detailed in data file
 * @param selectedCity - the city to filter projects by
 * @returns A filtered set of bikeway segments for the selected city
 */
function getCityProjects(projects: Projects, selectedCity: City): Projects {
  return {
    type: 'FeatureCollection',
    features: projects.features.filter(
      (feature) => feature.properties.city === selectedCity,
    ),
  };
}

function App() {
  const [selectedCity, setSelectedCity] = useState<City>(DEFAULT_CITY);
  const { bikewaySegmentData, isDataLoading, dataLoadError } = useBikewayData();

  if (isDataLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-gray">Loading bikeway data...</p>
      </div>
    );
  }

  const filteredCityBikewaySegmentData = getCityProjects(
    bikewaySegmentData,
    selectedCity,
  );

  const completedMilesByYear = getCompletedMilesByYear(
    filteredCityBikewaySegmentData,
  );

  const displayYearData = completedMilesByYear.find(
    (data) => data.year === DEFAULT_YEAR,
  );

  const tabs = [
    {
      id: 'bike-lanes',
      title: 'Protected Bike Lanes',
      stat: displayYearData
        ? `${displayYearData.lane_miles.toFixed(1)} miles`
        : 'N/A',
      subtitle: displayYearData
        ? `completed in ${displayYearData.year}`
        : 'N/A',
      icon: bikerIcon,
      content: (
        <ProtectedBikeLanesTab
          key={`protected-bike-lanes-${CITY_MAP[selectedCity].id}`} // forces remount and data refresh on city change
          projects={filteredCityBikewaySegmentData}
          completedMilesByYear={completedMilesByYear}
          selectedCity={selectedCity}
        />
      ),
    },
    {
      // TODO: Insert actual data
      id: 'bike-network',
      title: 'Bike Network Coverage',
      stat: '27%',
      subtitle: 'as of August 2025',
      icon: networkIcon,
      content: (
        <BikeNetworkCoverageTab
          key={`bike-network-${CITY_MAP[selectedCity].id}`}
          selectedCity={selectedCity}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-12">
      <header className="flex items-center justify-between p-8">
        <a
          href={CITY_MAP[selectedCity].clickThroughUrl}
          className="no-underline!"
        >
          <img src={sfaLogo} alt="Streets For All logo" className="h-32 w-32" />
        </a>
        <div className="flex gap-2">
          {Object.keys(CITY_MAP).map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city as City)}
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                selectedCity === city
                  ? 'border-orange bg-orange-light text-black'
                  : 'border-gray-light bg-white text-gray hover:border-gray'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </header>
      <div className="container mx-auto px-8">
        <section className="mb-12">
          <header className="mb-4">
            <a
              href={CITY_MAP[selectedCity].clickThroughUrl}
              className="inline-flex gap-1 items-center no-underline! text-gray"
            >
              {selectedCity}
              <Icon icon="meteor-icons:chevron-right" />
            </a>
            <h1 className="font-bold text-3xl">
              Protected Bike Network Tracker
            </h1>
          </header>

          <p className="text-lg">
            Protected bike lanes are an important way for cyclists to get around
            while staying safe. The more there are, the easier it is for
            everyone, including seniors and children. We built this tracker to
            give you visibility into not only the number of lanes completed each
            year, but also the coverage our network provides.{' '}
            <a href="#">Learn more</a>
          </p>

          {dataLoadError && (
            <p className="mt-3 text-sm text-red">{dataLoadError}</p>
          )}
        </section>

        <Tabs.Root className="flex flex-col" defaultValue={tabs[0].id}>
          <Tabs.List
            className="flex gap-2 shrink-0 justify-start border-b border-gray-light"
            aria-label="View"
          >
            {
              // Tabs
              tabs.map((tab) => (
                <Tabs.Trigger
                  className="group flex cursor-pointer select-none items-center gap-4 px-4 py-2 rounded-t-lg border border-b-0 border-gray-light
              data-[state=active]:bg-orange-light data-[state=active]:border-[3px] data-[state=active]:border-orange data-[state=active]:px-3.5 data-[state=active]:pt-1.5 data-[state=active]:pb-[5px]"
                  value={tab.id}
                  key={tab.id}
                >
                  <img
                    src={tab.icon}
                    className="h-20 grayscale group-data-[state=active]:grayscale-0"
                  />

                  <div className="flex flex-col items-start">
                    <span className="leading-tight text-lg">{tab.title}</span>
                    <span className="leading-tight font-bold text-3xl">
                      {tab.stat}
                    </span>
                    <span className="leading-tight text-lg text-gray">
                      {tab.subtitle}
                    </span>
                  </div>
                </Tabs.Trigger>
              ))
            }
          </Tabs.List>

          {
            // Tab contents
            tabs.map((tab) => (
              <Tabs.Content className="grow pt-12" value={tab.id} key={tab.id}>
                {tab.content}
              </Tabs.Content>
            ))
          }
        </Tabs.Root>
      </div>
      <footer className="p-8"></footer>
    </div>
  );
}

export default App;
