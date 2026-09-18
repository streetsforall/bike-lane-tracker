import { Link } from 'react-router-dom';

import MilesCompletedMultiCity from '../../components/milesCompletedMultiCity';
import protectedBikewaysTotalsData from '../../data/protectedBikewaysTotals.json';
import type { MilesCompleted } from '../../@types/milesCompleted';
import { CITY_MAP } from '../../utils/constants';

function Home() {
  const milesCompletedTotalsData =
    protectedBikewaysTotalsData as MilesCompleted[];

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center gap-8 bg-cover bg-center px-8 py-16 text-center"
      style={{
        backgroundImage:
          "url('https://images.squarespace-cdn.com/content/634e1243add7446ca0901f58/d3e07815-f436-4253-b7d4-00758ae2fd5e/SFA_Landing.jpg?content-type=image/jpeg')",
      }}
    >
      <div className="absolute inset-0 bg-black/55" />

      <h1 className="relative font-bold text-4xl text-white">
        Bike and Roll Network Tracker
      </h1>

      <p className="relative max-w-2xl text-lg text-white">
        Protected bike lanes are an important way for cyclists to get around
        while staying safe. The more there are, the easier it is for everyone,
        including seniors and children. We built this tracker to give you
        visibility into not only the number of lanes completed each year, but
        also the coverage our network provides.
      </p>

      <div className="relative flex flex-wrap justify-center gap-6">
        <Link
          to={CITY_MAP['Los Angeles'].route}
          className="cursor-pointer rounded-lg bg-orange px-6 py-3 text-base font-semibold text-white no-underline! transition-colors hover:bg-orange-light hover:text-black"
        >
          Los Angeles
        </Link>
        <Link
          to={CITY_MAP['San Francisco'].route}
          className="cursor-pointer rounded-lg bg-orange px-6 py-3 text-base font-semibold text-white no-underline! transition-colors hover:bg-orange-light hover:text-black"
        >
          San Francisco
        </Link>
      </div>

      <div className="relative w-full max-w-4xl rounded-2xl bg-white p-6 text-left shadow-lg">
        <MilesCompletedMultiCity
          milesCompletedTotals={milesCompletedTotalsData}
        />
      </div>
    </div>
  );
}

export default Home;
