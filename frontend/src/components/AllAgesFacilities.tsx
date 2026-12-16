import class1Image from '../assets/class_1.png';
import class4Image from '../assets/class_4.png';
import slowStreetImage from '../assets/slow_street.png';
import ContentSection from './shared/ContentSection';
import type { City } from '../utils/constants';

const FACILITY_TYPES: {
  id: string;
  image: string;
  imageAlt: string;
  title: string;
  description: string;
  /** Caveats shown only on the given city's page */
  cityNotes?: Partial<Record<City, string>>;
}[] = [
  {
    id: 'greenway',
    image: slowStreetImage,
    imageAlt:
      'Illustration of a child on a bike and a parent riding a cargo bike with two kids past a planted traffic circle',
    title: 'Neighborhood Greenways',
    description:
      'Quiet residential streets where people share the road with only light local traffic. Traffic circles, diverters, and other calming features prevent speeding or cut-through trips. NACTO recommends speeds under 20 mph and below 2,000 daily cars.',
    cityNotes: {
      'Los Angeles':
        'Los Angeles currently has no neighborhood greenway program equivalent so no low stress streets are included.',
    },
  },
  {
    id: 'class-1',
    image: class1Image,
    imageAlt:
      'Illustration of two people biking and a roller skater sharing a car-free path',
    title: 'Class I: Off-Street Paths',
    description:
      'Paved paths completely separate from the street, often running through parks or along rivers. With no cars at all, they offer the most comfortable ride for people of every age and ability.',
  },
  {
    id: 'class-4',
    image: class4Image,
    imageAlt:
      'Illustration of a person biking with groceries and a person on a scooter in a bike lane separated from traffic by curbs',
    title: 'Class IV: Protected Bike Lanes',
    description:
      'On-street bike lanes physically separated from car traffic by posts, curbs, planters, or parked cars. They bring the comfort of a dedicated path to busy streets, giving people a direct and protected route to where they need to go.',
  },
];

function AllAgesFacilities({ city }: { city: City }) {
  return (
    <ContentSection title="What Makes a Bike Route All Ages?">
      <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
        {FACILITY_TYPES.map(
          ({ id, image, imageAlt, title, description, cityNotes }) => (
            <div key={id} className="flex flex-col gap-4">
              <img
                src={image}
                alt={imageAlt}
                loading="lazy"
                className="aspect-[3/2] w-full object-contain"
              />
              <h3 className="mt-2 font-bold text-lg leading-tight sm:text-xl">
                {title}
              </h3>
              <p className="text-gray-dark">{description}</p>
              {cityNotes?.[city] && (
                <p className="rounded-lg border border-gray-light p-3 text-sm text-gray-dark">
                  <strong>Note:</strong> {cityNotes[city]}
                </p>
              )}
            </div>
          ),
        )}
      </div>
    </ContentSection>
  );
}

export default AllAgesFacilities;
