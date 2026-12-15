// Corners of the whole map (web maps stop at about 85 degrees north and south)
const WORLD_RING: GeoJSON.Position[] = [
  [-180, -85],
  [180, -85],
  [180, 85],
  [-180, 85],
  [-180, -85],
];

/**
 * Inverts a city boundary into the area outside it: the whole map with the city
 * cut out. Enclaves (holes in the boundary, such as Beverly Hills within Los
 * Angeles) aren't part of the city, so they're included.
 *
 * @param boundary {GeoJSON.FeatureCollection} The city boundary
 * @returns {GeoJSON.Feature<GeoJSON.MultiPolygon>} Everything outside the city
 */
function getAreaOutsideBoundary(
  boundary: GeoJSON.FeatureCollection,
): GeoJSON.Feature<GeoJSON.MultiPolygon> {
  const polygons = boundary.features.flatMap(({ geometry }) => {
    if (geometry.type === 'Polygon') return [geometry.coordinates];
    if (geometry.type === 'MultiPolygon') return geometry.coordinates;
    return [];
  });
  const cityRings = polygons.map(([outerRing]) => outerRing);
  const enclaveRings = polygons.flatMap(([, ...holes]) => holes);

  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'MultiPolygon',
      coordinates: [
        [WORLD_RING, ...cityRings],
        ...enclaveRings.map((ring) => [ring]),
      ],
    },
  };
}

export { getAreaOutsideBoundary };
