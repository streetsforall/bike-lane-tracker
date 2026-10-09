import { Icon } from '@iconify/react';

import type { City } from '../utils/constants';
import { CITY_CONTENT } from '../utils/cityContent';

function Methodology({ selectedCity }: { selectedCity: City }) {
  const bikewayClasses = CITY_CONTENT[selectedCity].methodologyBikewayClasses;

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
        'Completed Projects are updated via city data sources and are only as up to date as the data reported. For projects in the pipeline, Streets for All is manually tracking the progress of these projects.',
    },
    {
      id: 'calculating-coverage',
      title: 'Calculating Coverage',
      description:
        'Each census tract is split into pieces based on proximity (within a quarter mile) to protected bikeways, and tagged by the status (complete, construction, planning, or stalled) of the nearest lane. Covered population is calculated as the prorated share of the tract that is "covered". Tract population counts are taken from the 2020 census.',
    },
  ];

  return (
    <section className="border-t border-gray-light pt-8">
      <h2 className="font-bold text-2xl">Methodology</h2>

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
    </section>
  );
}

export default Methodology;
