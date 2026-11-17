import ContentSection from './shared/ContentSection';

// Images live in /public; prefix with the app's base path so they resolve
// when the site is served from a subdirectory (VITE_BASE_PATH)
const imageUrl = (fileName: string) => `${import.meta.env.BASE_URL}${fileName}`;

const FACILITY_TYPES = [
  {
    id: 'greenway',
    image: 'greenway.png',
    title: 'Neighborhood Greenways',
    description:
      'Quiet residential streets where bikes, scooters, and people on foot share the road with only light, slow local traffic. Traffic circles, diverters, and other calming features keep through-traffic out and speeds low, so the street feels safe for kids, families, and cargo bikes.',
  },
  {
    id: 'class-1',
    image: 'class_1.png',
    title: 'Class I: Off-Street Paths',
    description:
      'Paved paths completely separate from the street, often running through parks or along waterfronts. With no cars at all, they offer the most comfortable ride for people of every age and ability.',
  },
  {
    id: 'class-4',
    image: 'class_4.png',
    title: 'Class IV: Separated Bikeways',
    description:
      'On-street bike lanes physically separated from car traffic by posts, curbs, planters, or parked cars. They bring the comfort of a dedicated path to busy streets, giving people a direct and protected route to where they need to go.',
  },
];

function AllAgesFacilities() {
  return (
    <ContentSection
      title="What Makes a Bike Route All Ages?"
      description="An all ages and abilities bike route is one that feels safe and comfortable for anyone, from an eight-year-old to an eighty-year-old. We count three kinds of facilities toward the network:"
    >
      <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
        {FACILITY_TYPES.map(({ id, image, title, description }) => (
          <div key={id} className="flex flex-col gap-4">
            <img
              src={imageUrl(image)}
              alt=""
              loading="lazy"
              className="aspect-[3/2] w-full rounded-lg object-cover"
            />
            <h3 className="mt-2 font-bold text-xl leading-tight">{title}</h3>
            <p className="text-gray-dark">{description}</p>
          </div>
        ))}
      </div>
    </ContentSection>
  );
}

export default AllAgesFacilities;
