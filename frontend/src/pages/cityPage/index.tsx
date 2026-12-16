import Header from '../../components/Header';
import ProtectedProjects from '../../components/ProtectedProjects';
import MilesCompletedSingleCity from '../../components/milesCompletedSingleCity';
import MilesByStatus from '../../components/milesByStatus';
import Methodology from '../../components/Methodology';
import DataSources from '../../components/DataSources';
import SummaryStats from '../../components/summaryStats';
import AllAgesFacilities from '../../components/AllAgesFacilities';
import AllAgesIntro from '../../components/AllAgesIntro';
import ContentSection from '../../components/shared/ContentSection';
import FeedbackPrompt from '../../components/shared/FeedbackPrompt';
import { CITY_MAP, type City } from '../../utils/constants';
import { CITY_DATA } from '../../utils/cityData';

function CityPage({ city }: { city: City }) {
  const cityData = CITY_DATA[city];
  const bikewaySegmentData = cityData.bikewayData;
  const coverageGapsData = cityData.coverageGapsData;

  return (
    <div className="flex flex-col gap-8">
      <Header selectedCity={city} />

      <main className="container mx-auto flex flex-col gap-8 px-4 sm:px-8">
        <AllAgesIntro city={city} className="mt-5" />

        <SummaryStats
          city={city}
          projects={bikewaySegmentData}
          coverageGapsData={coverageGapsData}
        />

        <MilesCompletedSingleCity
          key={`${CITY_MAP[city].id}-miles-completed`} // forces remount and state reset on city change
          projects={bikewaySegmentData}
        />

        <MilesByStatus
          key={`${CITY_MAP[city].id}-miles-by-status`} // forces remount and state reset on city change
          projects={bikewaySegmentData}
        />

        <ProtectedProjects
          key={`${CITY_MAP[city].id}-protected-projects`} // forces remount and state reset on city change
          cityData={cityData}
          selectedCity={city}
        />

        <AllAgesFacilities city={city} />

        <Methodology selectedCity={city} />

        <DataSources selectedCity={city} />

        <ContentSection
          className="mb-4"
          title="Feedback"
          description={<FeedbackPrompt />}
        />
      </main>
    </div>
  );
}

export default CityPage;
