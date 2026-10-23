import Header from '../../components/Header';
import ProtectedProjects from '../../components/protectedProjects';
import MilesCompletedSingleCity from '../../components/milesCompletedSingleCity';
import Methodology from '../../components/Methodology';
import DataSources from '../../components/DataSources';
import SummaryStats from '../../components/summaryStats';
import { CITY_MAP, type City } from '../../utils/constants';

function CityPage({ city }: { city: City }) {
  const bikewaySegmentData = CITY_MAP[city].bikewayData;
  const coverageGapsData = CITY_MAP[city].coverageGapsData;

  return (
    <div className="flex flex-col gap-8">
      <Header selectedCity={city} />

      <div className="container mx-auto px-4 sm:px-8">
        <section className="mb-12">
          <header className="mb-4">
            <h1 className="font-bold text-3xl">
              Bike and Roll Network Tracker
            </h1>
          </header>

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
        </section>

        <SummaryStats
          projects={bikewaySegmentData}
          coverageGapsData={coverageGapsData}
        />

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
            <section className="border-t border-gray-light pt-8">
              <h2 className="font-bold text-2xl">Call to Action</h2>
              <p className="text-lg mt-2">Take action!</p>
              <p className="text-lg mt-2">
                Tell Mayor Lurie and SFMTA that you’re ready for the city to{' '}
                <strong>close the gaps</strong> in the city’s most popular and
                critical crosstown routes.
              </p>

              {/* TODO: wire up real action link (SF: embed Action Network form) */}
              <a
                href="#"
                className="mt-4 inline-block cursor-pointer rounded-lg bg-orange px-8 py-3 font-semibold text-white no-underline! transition-colors hover:bg-orange-light hover:text-black"
              >
                Sign the petition
              </a>
            </section>
          </div>
        )}

        <div className="pt-12">
          <Methodology selectedCity={city} />
        </div>

        <div className="pt-12">
          <DataSources selectedCity={city} />
        </div>

        <div>
          <section className="border-t border-gray-light pt-8 mb-8">
            <h2 className="font-bold text-2xl">Feedback</h2>
            <p className="text-gray mb-4">
              Notice anything wrong or missing?{' '}
              <a
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Let us know
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default CityPage;
