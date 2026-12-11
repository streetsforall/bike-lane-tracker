import Header from '../../components/Header';
import ProtectedProjects from '../../components/ProtectedProjects';
import MilesCompletedSingleCity from '../../components/milesCompletedSingleCity';
import Methodology from '../../components/Methodology';
import DataSources from '../../components/DataSources';
import SummaryStats from '../../components/summaryStats';
import AllAgesFacilities from '../../components/AllAgesFacilities';
import AllAgesIntro from '../../components/AllAgesIntro';
import ButtonPrimary from '../../components/shared/ButtonPrimary';
import ContentSection from '../../components/shared/ContentSection';
import { CITY_MAP, SF_PETITION_URL, type City } from '../../utils/constants';

function CityPage({ city }: { city: City }) {
  const bikewaySegmentData = CITY_MAP[city].bikewayData;
  const coverageGapsData = CITY_MAP[city].coverageGapsData;

  return (
    <div className="flex flex-col gap-8">
      <Header selectedCity={city} />

      <div className="container mx-auto flex flex-col gap-8 px-4 sm:px-8">
        <AllAgesIntro city={city} className="mt-5" />

        {/* <section>
          {city === 'San Francisco' ? (
            <>
              <p className="text-lg">
                San Francisco adopted the{' '}
                <a
                  href="https://www.sfmta.com/projects/biking-and-rolling-plan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  Biking and Rolling Plan in March 2025
                </a>
                , which set a goal of connecting every San Franciscan to within
                1/4 mile of a safe, comfortable “All Ages and Abilities” network
                within 10 years, by 2035.
              </p>
              <p className="text-lg mt-4">
                Streets For All is tracking the city’s progress toward that
                goal–and toward closing critical gaps in the bike network–based
                on how many miles of separated bike lanes and Slow Streets are
                added to the network or improved upon each year.{' '}
              </p>
            </>
          ) : (
            <p className="text-lg">
              Protected bike lanes are an important way for cyclists to get
              around while staying safe. The more there are, the easier it is
              for everyone, including seniors and children. We built this
              tracker to give you visibility into not only the number of lanes
              completed each year, but also the coverage our network
              provides.{' '}
            </p>
          )}
        </section> */}

        <SummaryStats
          city={city}
          projects={bikewaySegmentData}
          coverageGapsData={coverageGapsData}
        />

        <MilesCompletedSingleCity
          key={`${CITY_MAP[city].id}-miles-completed`} // forces remount and state reset on city change
          projects={bikewaySegmentData}
        />

        <ProtectedProjects
          key={`${CITY_MAP[city].id}-protected-projects`} // forces remount and state reset on city change
          projects={bikewaySegmentData}
          coverageGapsData={coverageGapsData}
          selectedCity={city}
        />

        <AllAgesFacilities />

        {city === 'San Francisco' && (
          <ContentSection title="Call to Action">
            <p className="text-lg">Take action!</p>
            <p className="text-lg mt-2">
              Tell Mayor Lurie and SFMTA that you’re ready for the city to{' '}
              <strong>close the gaps</strong> in the city’s most popular and
              critical crosstown routes.
            </p>

            <ButtonPrimary url={SF_PETITION_URL} isExternal className="mt-4">
              Sign the petition
            </ButtonPrimary>
          </ContentSection>
        )}

        <Methodology selectedCity={city} />

        <DataSources selectedCity={city} />

        <ContentSection
          className="mb-4"
          title="Feedback"
          description={
            <>
              Notice anything wrong or missing?{' '}
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLScpHTWolH7PpjZnBXWgV76iFNKhtGlxbzAjWEU-lV3KCRVrWg/viewform"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Let us know
              </a>
            </>
          }
        />
      </div>
    </div>
  );
}

export default CityPage;
