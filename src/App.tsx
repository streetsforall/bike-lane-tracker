import * as Tabs from '@radix-ui/react-tabs';
import { Icon } from '@iconify/react';

import '@fontsource-variable/inter';
import './App.css';
import sfaLogo from './assets/sfa-logo.png';
import bikerIcon from './assets/biker-icon.png';
import networkIcon from './assets/network-icon.png';
import BikeNetworkCoverageTab from './components/bikeNetworkCoverageTab';
import ProtectedBikeLanesTab from './components/protectedBikeLanesTab';

import completedProtectedAllTime from './data/completedProtectedAllTimeSanFrancisco2026-04-30.json'; // TODO: do we want to declare geojson
import type { RawProjects, RawProjectSum } from './@types/rawProject';

function getCompletedProjectsSumByYear() {
  const completedProjects = completedProtectedAllTime as RawProjects;

  const recentProjects = completedProjects.features.filter((project) => {
    const completionYear = project.properties.completion_year;
    return (
      completionYear !== null && completionYear >= new Date().getFullYear() - 4
    );
  });

  const completedProjectsGroupedByYear = recentProjects.reduce(
    (acc: Record<number, number>, project) => {
      const year = project.properties.completion_year;
      const miles = project.properties.lane_miles;

      if (year === null) {
        return acc;
      }

      if (!acc[year]) {
        acc[year] = 0;
      }
      acc[year] += miles;

      return acc;
    },
    {},
  );

  const sumByYearData: RawProjectSum[] = Object.entries(
    completedProjectsGroupedByYear,
  )
    .map(([year, lane_miles]) => ({
      year: parseInt(year),
      lane_miles,
    }))
    .sort((a, b) => a.year - b.year);

  return sumByYearData;
}

function App() {
  // bike-lanes tab header data calculations
  const sumByYearData = getCompletedProjectsSumByYear();
  let latestYearData = null;
  if (sumByYearData.length > 0) {
    latestYearData = sumByYearData[sumByYearData.length - 1];
  }

  const tabs = [
    {
      id: 'bike-lanes',
      title: 'Protected Bike Lanes',
      stat: latestYearData
        ? `${latestYearData.lane_miles.toFixed(1)} miles`
        : 'N/A',
      subtitle: latestYearData ? `completed in ${latestYearData.year}` : 'N/A',
      icon: bikerIcon,
      content: <ProtectedBikeLanesTab completedMilesPerYear={sumByYearData} />,
    },
    {
      // TODO: Insert actual data
      id: 'bike-network',
      title: 'Bike Network Coverage',
      stat: '27%',
      subtitle: 'as of August 2025',
      icon: networkIcon,
      content: <BikeNetworkCoverageTab />,
    },
  ];

  return (
    <div className="flex flex-col gap-12">
      <header className="p-8">
        <a href="https://www.streetsforallsf.org">
          <img src={sfaLogo} alt="Streets For All logo" className="h-32 w-32" />
        </a>
      </header>
      <div className="container mx-auto px-8">
        <section className="mb-12">
          <header className="mb-4">
            <a
              href="https://www.streetsforallsf.org"
              className="inline-flex gap-1 items-center no-underline! text-gray"
            >
              San Francisco
              <Icon icon="meteor-icons:chevron-right" />
            </a>
            <h1 className="font-bold text-3xl">
              San Francisco: Protected Bike Network Tracker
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
