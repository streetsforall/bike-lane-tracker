import { Icon } from '@iconify/react';

import Header from '../../components/Header';
import ProtectedProjects from '../../components/protectedProjects';
import MilesCompletedSingleCity from '../../components/milesCompletedSingleCity';
import Methodology from '../../components/Methodology';
import CallToAction from '../../components/CallToAction';
import DataSources from '../../components/DataSources';
import SummaryStats from '../../components/summaryStats';
import { CITY_MAP, type City } from '../../utils/constants';

function CityPage({ city }: { city: City }) {
  const bikewaySegmentData = CITY_MAP[city].bikewayData;
  const coverageGapsData = CITY_MAP[city].coverageGapsData;

  return (
    <div className="flex flex-col gap-8">
      <Header selectedCity={city} />

      <div className="mx-auto max-w-[58rem] w-full px-4">
        <section className="mb-12 md:px-[2rem]">
          <div className="mb-4 ">
            <a
              href={CITY_MAP[city].clickThroughUrl}
              className="inline-flex gap-1 items-center no-underline! text-gray"
            >
              <Icon icon="meteor-icons:chevron-left" />

              {city}
            </a>
            <h1 className="font-bold text-[4rem] leading-[0.96] mt-4 tracking-[-0.03em]">
              Bike and Roll Network&nbsp;Tracker
            </h1>
          </div>
          <div className="text-lg">
            {city === 'San Francisco' ? (
              <>
                <p>
                  San Francisco adopted the{' '}
                  <a
                    href="https://www.sfmta.com/projects/biking-and-rolling-plan"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    Biking and Rolling Plan in March 2025
                  </a>
                  , which set a goal of connecting every San Franciscan to
                  within 1/4 mile of a safe, comfortable “All Ages and
                  Abilities” network within 10 years, by 2035.
                </p>
                <p className="mt-4">
                  Streets For All is tracking the city’s progress toward that
                  goal–and toward closing critical gaps in the bike
                  network–based on how many miles of separated bike lanes and
                  Slow Streets are added to the network or improved upon
                  each&nbsp;year.{' '}
                </p>
              </>
            ) : (
              <p>
                Protected bike lanes are an important way for cyclists to get
                around while staying safe. The more there are, the easier it is
                for everyone, including seniors and children. We built this
                tracker to give you visibility into not only the number of lanes
                completed each year, but also the coverage our
                network&nbsp;provides.{' '}
              </p>
            )}
          </div>
        </section>

        <SummaryStats selectedCity={city} coverageGapsData={coverageGapsData} />

        <div
          className="pt-12 flex flex-col gap-12"
          key={`protected-bike-lanes-${CITY_MAP[city].id}`} // forces remount and data refresh on city change
        >
          <ProtectedProjects
            projects={bikewaySegmentData}
            coverageGapsData={coverageGapsData}
            selectedCity={city}
          />

          <MilesCompletedSingleCity projects={bikewaySegmentData} />
        </div>

        {city === 'San Francisco' && (
          <div className="pt-12">
            <CallToAction />
          </div>
        )}

        <div className="pt-12">
          <Methodology selectedCity={city} />
        </div>

        <div className="pt-12">
          <DataSources selectedCity={city} />
        </div>
      </div>
    </div>
  );
}

export default CityPage;
