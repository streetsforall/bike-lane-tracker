import homePageImage from '../../assets/home_page.png';
import ButtonPrimary from '../../components/shared/ButtonPrimary';
import { CITY_MAP } from '../../utils/constants';

// NOTE: Hidden as of 10/2026 - hide until data process for other cities is improved
// import MilesCompletedMultiCity from '../../components/milesCompletedMultiCity'; #
// import protectedBikewaysTotalsData from '../../data/protectedBikewaysTotals.json';
// import type { MilesCompleted } from '../../@types/milesCompleted';

function Home() {
  // NOTE: Hidden as of 10/2026 - hide until data process for other cities is improved
  // const milesCompletedTotalsData = protectedBikewaysTotalsData as MilesCompleted[];

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 bg-white px-4 py-12 text-center text-black sm:px-8 sm:py-16">
      <img
        src={homePageImage}
        alt="Illustration of people getting around on cargo bikes, bikes, a kick scooter, and roller skates"
        className="w-full max-w-110"
      />

      <h1 className="font-bold text-3xl sm:text-4xl">
        All Ages Bike Network Tracker
      </h1>

      <p className="max-w-2xl text-lg">
        Comfortable places to bike are an important way for cyclists to get
        around while staying safe. We built this tracker to give you visibility
        into the number of lanes completed each year as well as the coverage our
        network provides.
      </p>

      <div className="flex flex-wrap justify-center gap-6">
        <ButtonPrimary url={CITY_MAP['Los Angeles'].route}>
          Los Angeles
        </ButtonPrimary>
        <ButtonPrimary url={CITY_MAP['San Francisco'].route}>
          San Francisco
        </ButtonPrimary>
      </div>

      {/* NOTE: Hidden as of 10/2026 - hide until data process for other cities is improved  */}
      {/* <div className="w-full max-w-4xl rounded-2xl border border-gray-light bg-white p-4 text-left sm:p-6">
        <MilesCompletedMultiCity
          milesCompletedTotals={milesCompletedTotalsData}
        />
      </div> */}
    </div>
  );
}

export default Home;
