import { Link } from 'react-router-dom';

import sfaLogo from '../../assets/sfa-logo.png';
import { CITY_MAP, type City } from '../../utils/constants';

function Header({ selectedCity }: { selectedCity: City }) {
  return (
    <header
      className="flex items-center justify-between px-8 py-4 border-b border-gray-light bg-cover bg-top"
      style={{
        backgroundImage:
          "url('https://images.squarespace-cdn.com/content/634e1243add7446ca0901f58/d3e07815-f436-4253-b7d4-00758ae2fd5e/SFA_Landing.jpg?content-type=image/jpeg')",
      }}
    >
      <a
        href={CITY_MAP[selectedCity].clickThroughUrl}
        className="no-underline!"
      >
        <img src={sfaLogo} alt="Streets For All logo" className="h-14 w-14" />
      </a>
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
