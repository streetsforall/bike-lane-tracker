import { Icon } from '@iconify/react';

import Header from '../../components/Header';
import ProtectedProjects from '../../components/protectedProjects';
import MilesCompletedSingleCity from '../../components/milesCompletedSingleCity';
import Methodology from '../../components/Methodology';
import CallToAction from '../../components/CallToAction';
import DataSources from '../../components/DataSources';
import SummaryStats from '../../components/summaryStats';
import { CITY_MAP, type City } from '../../utils/constants';
import { CITY_CONTENT } from '../../utils/cityContent';

function CityPage({ city }: { city: City }) {
  const bikewaySegmentData = CITY_MAP[city].bikewayData;
  const coverageGapsData = CITY_MAP[city].coverageGapsData;
  const cityContent = CITY_CONTENT[city];

  return (
    <div className="flex flex-col gap-8">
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
              Bike and Roll Network Tracker
            </h1>
          </header>

          {cityContent.intro}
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

        {cityContent.callToAction && (
          <div className="pt-12">
            <CallToAction>{cityContent.callToAction}</CallToAction>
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
