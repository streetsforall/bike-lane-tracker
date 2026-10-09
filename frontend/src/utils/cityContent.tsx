import type { CityContent } from '../@types/cityContent';
import type { City } from './constants';

const CITY_CONTENT: Record<City, CityContent> = {
  'San Francisco': {
    intro: (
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
          , which set a goal of connecting every San Franciscan to within 1/4
          mile of a safe, comfortable “All Ages and Abilities” network within 10
          years, by 2035.
        </p>
        <p className="text-lg mt-4">
          Streets For All is tracking the city’s progress toward that goal–and
          toward closing critical gaps in the bike network–based on how many
          miles of separated bike lanes and Slow Streets are added to the
          network or improved upon each year.{' '}
        </p>
      </>
    ),
    methodologyBikewayClasses:
      'bikeways designated by SFMTA as Class I (off-street path), Class IV (on-street separated bikeway), and Slow Streets as All Ages and Abilities infrastructure.',
    dataSources: {
      completedBikeLanes: [
        {
          label: 'SFMTA Open Data — Bikeway Network',
          url: 'https://data.sf.gov/Transportation/MTA-Bike-Network-Linear-Features/ygmz-vaxd/about_data',
          updatedAt: '#TODO: PULL FROM SOURCE',
        },
        {
          label: 'SFMTA Open Data — Slow Streets',
          url: 'https://data.sf.gov/Transportation/Slow-Streets/hkz3-itiu/about_data',
          updatedAt: '#TODO: PULL FROM SOURCE',
        },
      ],
      highInjuryNetwork: [
        {
          label: 'San Francisco Vision Zero High Injury Network',
          url: 'https://data.sf.gov/Health-and-Social-Services/Map-of-2024-High-Injury-Network/je98-scwe',
          updatedAt: 'Apr 13, 2026',
        },
      ],
    },
    callToAction: (
      <>
        Tell Mayor Lurie and SFMTA that you’re ready for the city to{' '}
        <strong>close the gaps</strong> in the city’s most popular and critical
        crosstown routes.
      </>
    ),
  },
  'Los Angeles': {
    intro: (
      <p className="text-lg">
        Protected bike lanes are an important way for cyclists to get around
        while staying safe. The more there are, the easier it is for everyone,
        including seniors and children. We built this tracker to give you
        visibility into not only the number of lanes completed each year, but
        also the coverage our network provides.{' '}
      </p>
    ),
    methodologyBikewayClasses:
      'bikeways designated by MTA as Class I (off-street path), Class IV (on-street separated bikeway) as All Ages and Abilities infrastructure.',
    dataSources: {
      completedBikeLanes: [
        {
          label: 'LA GeoHub — LA City Bikeways',
          url: 'https://geohub.lacity.org/datasets/ladot::city-of-los-angeles-bikeways-1/about',
          updatedAt: '#TODO: PULL FROM SOURCE',
        },
      ],
      highInjuryNetwork: [
        {
          label: 'Los Angeles Vision Zero High Injury Network',
          url: 'https://geohub.lacity.org/datasets/ladot::high-injury-network-2024/about?layer=10',
          updatedAt: 'Jan 7, 2026',
        },
      ],
    },
  },
};

export { CITY_CONTENT };
