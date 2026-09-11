import { Link } from 'react-router-dom';

import MilesCompletedMultiCity from '../../components/milesCompletedMultiCity';
import protectedBikewaysTotalsData from '../../data/protectedBikewaysTotals.json';
import type { MilesCompleted } from '../../@types/milesCompleted';
import { CITY_MAP } from '../../utils/constants';

function Home() {
  const milesCompletedTotalsData =
    protectedBikewaysTotalsData as MilesCompleted[];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-16 px-8 py-16 text-center">
      <h1 className="font-bold text-4xl">Protected Bike Lane Tracker</h1>

      <p className="max-w-2xl text-lg">
        Protected bike lanes are an important way for cyclists to get around
        while staying safe. The more there are, the easier it is for everyone,
        including seniors and children. We built this tracker to give you
        visibility into not only the number of lanes completed each year, but
        also the coverage our network provides.
      </p>

      <div className="flex flex-wrap justify-center gap-6">
        <Link
          to={CITY_MAP['Los Angeles'].route}
          className="cursor-pointer rounded-full bg-orange px-12 py-6 text-xl font-semibold text-white transition-colors hover:bg-orange-light hover:text-black"
        >
          Los Angeles
        </Link>
        <Link
          to={CITY_MAP['San Francisco'].route}
          className="cursor-pointer rounded-full bg-orange px-12 py-6 text-xl font-semibold text-white transition-colors hover:bg-orange-light hover:text-black"
        >
          San Francisco
        </Link>
      </div>

      <div className="w-full max-w-4xl text-left">
        <MilesCompletedMultiCity
          milesCompletedTotals={milesCompletedTotalsData}
        />
      </div>
    </div>
  );
}

export default Home;
