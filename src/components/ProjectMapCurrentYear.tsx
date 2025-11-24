import { useRef, useState } from 'react';
import Map, {
  Source,
  Layer,
  NavigationControl,
  type LineLayerSpecification,
  type MapRef,
  type MapLayerMouseEvent,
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
  const [hoveredId, setHoveredId] = useState<number | string>();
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
        'line-opacity': [
          'case',
          // If hovering over a feature
          ['boolean', ['feature-state', 'hover'], false],
          [
            'case',
            // And the current feature is the active one
            ['boolean', ['feature-state', 'active'], false],
            1,
            0.25,
          ],
          1,
        ],
        'line-width': [
          'case',
          // If the current feature is the active one
          ['boolean', ['feature-state', 'active'], false],
          8,
          4,
        ],
      },
    });
  };

  const onHover = (event: MapLayerMouseEvent) => {
    if (event.features?.length) {
      // If hovering over a feature

      // Fade all features
      projects.features.forEach((feature) => {
        mapRef.current?.setFeatureState(
          { source: 'projects', id: feature.id },
          { hover: true },
        );
      });

      // Replace any previous feature
      if (hoveredId) {
        mapRef.current?.setFeatureState(
          { source: 'projects', id: hoveredId },
          { active: false },
        );
      }

      // Activate hovered feature
      setHoveredId(event.features[0].id);
      mapRef.current?.setFeatureState(
        { source: 'projects', id: event.features[0].id },
        { active: true },
      );
    } else {
      // Hovering over no features

      // Unfade all features
      projects.features.forEach((feature) => {
        mapRef.current?.setFeatureState(
          { source: 'projects', id: feature.id },
          { hover: false },
        );
      });

      // Clear active feature completely
      if (hoveredId) {
        mapRef.current?.setFeatureState(
          { source: 'projects', id: hoveredId },
          { active: false, hover: false },
        );
        setHoveredId(undefined);
      }
    }
  };

  // Cast as GeoJSON
  const projects = projectData as GeoJSON.FeatureCollection;

  // Map legend
  const legend = [
    { borderColorClass: 'border-purple-dark', label: 'Completed Project' },
    { borderColorClass: 'border-green', label: 'Under Construction' },
    { borderColorClass: 'border-blue', label: 'In Planning' },
    { borderColorClass: 'border-orange', label: 'Stalled' },
  ];

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      {/* Map legend */}
      <div className="absolute left-4 bottom-4 z-10 bg-white p-2 text-sm rounded-lg">
        <span className="block mb-1 text-gray">2025 Projects: Status</span>

        <ul className="flex flex-col gap-3 p-2">
          {legend.map((item) => (
            <li key={item.borderColorClass} className="flex gap-2 items-center">
              <div
                className={`border-2 ${item.borderColorClass} rounded-full h-0 w-6`}
              />
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      {/* Map */}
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
        onMouseMove={onHover}
        interactiveLayerIds={['projects-line']}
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
