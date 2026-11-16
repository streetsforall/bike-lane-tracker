import { Icon } from '@iconify/react';
import ContentSection from './shared/ContentSection';

import type { City } from '../utils/constants';

const METHODOLOGY_BIKEWAY_CLASSES: Record<City, string> = {
  'San Francisco':
    'bikeways designated by SFMTA as Class I (off-street path), Class IV (on-street separated bikeway), and Slow Streets as All Ages and Abilities infrastructure.',
  'Los Angeles':
    'bikeways designated by MTA as Class I (off-street path), Class IV (on-street separated bikeway) as All Ages and Abilities infrastructure.',
};

function Methodology({ selectedCity }: { selectedCity: City }) {
  const bikewayClasses = METHODOLOGY_BIKEWAY_CLASSES[selectedCity];

  const sections = [
    {
      id: 'all-ages-and-abilities',
      title: 'All Ages and Ability Facilties',
      description: (
        <>
          <a
            href="https://nacto.org/publication/urban-bikeway-design-guide/planning-and-developing-a-bikeable-city/designing-for-all-ages-and-abilities/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            NACTO provides guidance on All Ages and Abilities facilities
          </a>{' '}
          that depends on the context of vehicle volumes and speeds on a street.
          For our analysis, Streets For All includes {bikewayClasses}
        </>
      ),
    },
    {
      id: 'tracking-bike-lane-projects',
      title: 'Tracking Bike Lane Projects',
      description:
        'Completed Projects are updated via city data sources and are only as up to date as the data reported. For projects in the pipeline, Streets For All is manually tracking the progress of these projects.',
    },
    {
      id: 'calculating-coverage',
      title: 'Calculating Coverage',
      description:
        'Each census tract is split into pieces based on proximity (within a quarter mile) to protected bikeways, and tagged by the status (complete, construction, planning, or stalled) of the nearest lane. Covered population is calculated as the prorated share of the tract that is "covered". Tract population counts are taken from the 2020 census.',
    },
    {
      id: 'calculating-connectivity',
      title: 'Calculating Connectivity',
      description:
        'We place 2,500 sample points across the city in proportion to 2020 census population, and consider every pair of points 0.5 to 5 miles apart as a potential trip. A trip is connected if both ends are within a quarter mile of an all ages bikeway and the bikeways link them, either directly or with a short hop of up to 1/8 mile from the end of one bikeway to another. Connectivity is the share of all trips that are connected. The approach is adapted from low-stress network connectivity research (Mekuria, Furth & Nixon, 2012) and the PeopleForBikes Bicycle Network Analysis.',
    },
  ];

  return (
    <ContentSection title="Methodology">
      <div className="mt-4 flex flex-col gap-4">
        {sections.map((item) => (
          <div key={item.id} className="flex gap-2">
            <Icon
              icon="meteor-icons:chevron-right"
              className="mt-1.5 shrink-0 text-orange"
            />
            <div>
              <span className="font-bold text-lg">{item.title}</span>
              <p className="text-lg">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </ContentSection>
  );
}

export default Methodology;
