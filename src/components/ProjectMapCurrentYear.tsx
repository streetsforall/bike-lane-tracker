import { useRef, useState } from 'react';
import Map, {
  Source,
  Layer,
  NavigationControl,
  type LineLayerSpecification,
  type MapRef,
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import projectData from '../data/projectsGeo.json';

const mapStyle = import.meta.env.VITE_MAP_STYLE;

const PURPLE_DARK = getComputedStyle(document.documentElement).getPropertyValue(
  '--color-purple-dark',
);
const GREEN = getComputedStyle(document.documentElement).getPropertyValue(
  '--color-green',
);
const BLUE = getComputedStyle(document.documentElement).getPropertyValue(
  '--color-blue',
);
const ORANGE = getComputedStyle(document.documentElement).getPropertyValue(
  '--color-orange',
);

function ProjectMap() {
  const mapRef = useRef<MapRef>(null);
  const [projectsStyle, setprojectsStyle] = useState<LineLayerSpecification>({
    id: 'projects-line',
    type: 'line',
    source: 'projects',
    layout: {
      'line-cap': 'round',
    },
  });

  const onMapLoad = () => {
    // Hacky way to use color variables
    mapRef.current?.setGlobalStateProperty('purple', PURPLE_DARK);
    mapRef.current?.setGlobalStateProperty('green', GREEN);
    mapRef.current?.setGlobalStateProperty('blue', BLUE);
    mapRef.current?.setGlobalStateProperty('orange', ORANGE);

    setprojectsStyle({
      ...projectsStyle,
      paint: {
        'line-color': [
          'case',
          ['==', ['get', 'status'], 'complete'],
          ['global-state', 'purple'],
          ['==', ['get', 'status'], 'construction'],
          ['global-state', 'green'],
          ['==', ['get', 'status'], 'planning'],
          ['global-state', 'blue'],
          ['==', ['get', 'status'], 'stalled'],
          ['global-state', 'orange'],
          'black',
        ],
        'line-opacity': 1,
        'line-width': 4,
      },
    });
  };

  // Cast as GeoJSON
  const projects = projectData as GeoJSON.FeatureCollection;

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: -122.416667,
          latitude: 37.783333,
          zoom: 12,
        }}
        style={{ height: '100%', width: '100%' }}
        mapStyle={mapStyle}
        attributionControl={{ compact: true }}
        onLoad={onMapLoad}
      >
        <NavigationControl />

        <Source id="projects" type="geojson" data={projects}>
          <Layer {...projectsStyle} />
        </Source>
      </Map>
    </div>
  );
}

export default ProjectMap;
