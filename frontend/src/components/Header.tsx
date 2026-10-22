import { Link } from 'react-router-dom';

import sfaLogo from '../assets/sfa-logo.png';
import { CITY_MAP, type City } from '../utils/constants';

function Header({ selectedCity }: { selectedCity: City }) {
  return (
    <header className="flex items-center justify-between gap-4 px-4 py-4 border-b border-gray-light bg-cover bg-top sm:px-8">
      <img src={sfaLogo} alt="Streets For All logo" className="h-14 w-14" />
      <div className="flex gap-2">
        {Object.keys(CITY_MAP).map((city) => (
          <Link
            key={city}
            to={CITY_MAP[city as City].route}
            className={`cursor-pointer rounded-lg border px-4 py-2 text-sm font-semibold no-underline! transition-colors ${
              selectedCity === city
                ? 'border-orange bg-orange-light text-black'
                : 'border-gray-light bg-white text-gray hover:border-gray'
            }`}
          >
            {city}
          </Link>
        ))}
      </div>
    </header>
  );
}

export default Header;
