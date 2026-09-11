import { Icon } from '@iconify/react';

import bikerIcon from '../../assets/biker-icon.png';
import networkIcon from '../../assets/network-icon.png';
import Header from '../../components/header';
import ProtectedBikeLanesTab from '../../components/protectedBikeLanesTab';
import DataSourcesSection from '../../components/dataSourcesSection';
import protectedBikewaysTotalsData from '../../data/protectedBikewaysTotals.json';
import type { MilesCompleted } from '../../@types/milesCompleted';
import { CITY_MAP, DEFAULT_YEAR, type City } from '../../utils/constants';
import {
  summarizePopulationCoverage,
  summarizePipelineLaneMiles,
} from '../../utils/calculations';

function CityPage({ city }: { city: City }) {
  const bikewaySegmentData = CITY_MAP[city].bikewayData;
  const coverageGapsData = CITY_MAP[city].coverageGapsData;
  const milesCompletedTotalsData =
    protectedBikewaysTotalsData as MilesCompleted[];

  const displayYearData = milesCompletedTotalsData.find(
    (data) => data.city === city && data.completionYear === DEFAULT_YEAR,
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
      <Header selectedCity={city} />

      <div className="container mx-auto px-8">
        <section className="mb-12">
          <header className="mb-4">
            <a
              href={CITY_MAP[city].clickThroughUrl}
              className="inline-flex gap-1 items-center no-underline! text-gray"
            >
              {city}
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
            key={`protected-bike-lanes-${CITY_MAP[city].id}`} // forces remount and data refresh on city change
            projects={bikewaySegmentData}
            coverageGapsData={coverageGapsData}
            selectedCity={city}
          />
        </div>

        <div className="pt-12">
          <DataSourcesSection selectedCity={city} />
        </div>
      </div>
      <footer className="p-8"></footer>
    </div>
  );
}

export default CityPage;
