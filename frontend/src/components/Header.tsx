import { Link } from 'react-router-dom';

import sfaLogo from '../assets/sfa-logo.png';
import { CITY_MAP, type City } from '../utils/constants';

function Header({ selectedCity }: { selectedCity: City }) {
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-gray-light px-4 py-4 sm:px-8 md:flex-nowrap">
      <a
        href="https://www.streetsforall.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0"
      >
        <img
          src={sfaLogo}
          alt="Streets For All logo"
          className="block size-14"
        />
      </a>
      <p className="min-w-0 flex-1 text-lg font-bold sm:text-2xl">
        <Link to="/" className="no-underline!">
          All Ages Bike Network Tracker
        </Link>
      </p>
      <nav className="flex w-full gap-2 md:w-auto md:shrink-0">
        {Object.keys(CITY_MAP).map((city) => (
          <Link
            key={city}
            to={CITY_MAP[city as City].route}
            aria-current={selectedCity === city ? 'page' : undefined}
            className={`flex-1 cursor-pointer min-w-34 whitespace-nowrap rounded-lg border px-4 py-2 text-center text-sm font-semibold no-underline! transition-colors md:flex-none ${
              selectedCity === city
                ? 'border-green bg-green-light text-black'
                : 'border-gray-light bg-white text-gray hover:border-gray'
            }`}
          >
            {city}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export default Header;
