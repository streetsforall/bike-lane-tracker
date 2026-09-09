import { Icon } from '@iconify/react';
import { useState } from 'react';

import '@fontsource-variable/inter';
import './App.css';
import sfaLogo from './assets/sfa-logo.png';
import bikerIcon from './assets/biker-icon.png';
import networkIcon from './assets/network-icon.png';
import ProtectedBikeLanesTab from './components/protectedBikeLanesTab';
import protectedBikewaysTotalsData from './data/protectedBikewaysTotals.json';
import type { MilesCompleted } from './@types/milesCompleted';
import {
  summarizePopulationCoverage,
  summarizeCompletedLaneMilesByYear,
  summarizePipelineLaneMiles,
} from './utils/calculations';
import {
  CITY_MAP,
  DEFAULT_CITY,
  DEFAULT_YEAR,
  type City,
} from './utils/constants';

function App() {
  const [selectedCity, setSelectedCity] = useState<City>(DEFAULT_CITY);
  const bikewaySegmentData = CITY_MAP[selectedCity]?.bikewayData;
  const coverageGapsData = CITY_MAP[selectedCity]?.coverageGapsData;
  const milesCompletedTotalsData =
    protectedBikewaysTotalsData as MilesCompleted[];

  const completedLaneMilesByYear =
    summarizeCompletedLaneMilesByYear(bikewaySegmentData);
  const displayYearData = completedLaneMilesByYear.find(
    (data) => data.completionYear === DEFAULT_YEAR,
  );

  const pipelineLaneMiles = summarizePipelineLaneMiles(bikewaySegmentData);

  const { coveredPercent, pipelinePercent } =
    summarizePopulationCoverage(coverageGapsData);

  const stats = [
    {
      id: 'bike-lanes',
      title: 'Protected Bike Lanes',
      stat: displayYearData
        ? `${displayYearData.laneMiles.toFixed(1)} miles`
        : 'N/A',
      subtitle: displayYearData
        ? `completed in ${displayYearData.completionYear}`
        : 'N/A',
      icon: bikerIcon,
    },
    {
      id: 'network-coverage',
      title: 'Network Coverage',
      stat: `${coveredPercent.toFixed(0)}%`,
      subtitle: 'of population within .25 mi of a protected lane',
      icon: networkIcon,
    },
    {
      id: 'miles-in-pipeline',
      title: 'Miles in Pipeline',
      stat: `${pipelineLaneMiles.toFixed(1)} miles`,
      subtitle: 'in construction, planning, or stalled',
      icon: bikerIcon,
    },
    {
      id: 'coverage-in-pipeline',
      title: 'Coverage in Pipeline',
      stat: `${pipelinePercent.toFixed(0)}%`,
      subtitle: 'of population within .25 mi of a pipeline lane',
      icon: networkIcon,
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
        </section>

        <div className="flex gap-2 shrink-0 justify-start border-b border-gray-light pb-6">
          {stats.map((item) => (
            <div
              className="flex w-1/4 shrink-0 items-center gap-4 px-4 py-2 rounded-lg border border-gray-light"
              key={item.id}
            >
              <img src={item.icon} className="h-20" />

              <div className="flex flex-col items-start">
                <span className="flex min-h-8 items-center leading-tight text-lg">
                  {item.title}
                </span>
                <span className="flex min-h-8 items-center leading-tight font-bold text-3xl">
                  {item.stat}
                </span>
                <span className="line-clamp-2 min-h-12 leading-tight text-lg text-gray">
                  {item.subtitle}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-12">
          <ProtectedBikeLanesTab
            key={`protected-bike-lanes-${CITY_MAP[selectedCity].id}`} // forces remount and data refresh on city change
            projects={bikewaySegmentData}
            coverageGapsData={coverageGapsData}
            selectedCity={selectedCity}
            milesCompletedTotals={milesCompletedTotalsData}
          />
        </div>
      </div>
      <footer className="p-8"></footer>
    </div>
  );
}

export default App;
