import bikeRiders from '../assets/bike_riders.png';
import ButtonPrimary from './shared/ButtonPrimary';
import { CITY_MAP, SF_PETITION_URL, type City } from '../utils/constants';

function AllAgesIntro({
  city,
  className = '',
}: {
  city?: City;
  className?: string;
}) {
  return (
    <div
      className={`flex w-full flex-col items-center gap-6 sm:flex-row-reverse sm:gap-10 ${className}`}
    >
      <img
        src={bikeRiders}
        alt="Illustration of people of all ages biking together, including a child on a small bike and a parent carrying two kids in a cargo bike"
        className="w-2/3 sm:m-10 sm:w-1/2"
      />
      <div className="flex flex-col gap-4 sm:w-1/2 sm:text-left">
        {city && (
          <h1 className="text-3xl font-bold sm:text-5xl">
            {CITY_MAP[city].name}
          </h1>
        )}
        <p className="sm:text-lg">
          The only way to build a bikeable city is by making it safe for all. An
          all ages and abilities bike network is a connected set of routes that
          feel comfortable for anyone, from an eight-year-old to an
          eighty-year-old. That means protected bike lanes, off-street paths,
          and calm streets that link together. This website will update
          automatically to help track progress.{' '}
          <a
            href="https://data.streetsforall.org/blog/bike-tracker"
            className="text-blue-500 hover:underline"
          >
            Read more about this project here.
          </a>
        </p>
        {city === 'San Francisco' && (
          <ButtonPrimary
            url={SF_PETITION_URL}
            isExternal
            className="self-start"
          >
            Sign the petition
          </ButtonPrimary>
        )}
      </div>
    </div>
  );
}

export default AllAgesIntro;
