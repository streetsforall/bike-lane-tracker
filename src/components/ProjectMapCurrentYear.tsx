import { useRef, useState } from 'react';
import Map, {
  Layer,
  NavigationControl,
  Popup,
  Source,
  type LineLayerSpecification,
  type MapLayerMouseEvent,
  type MapRef,
} from 'react-map-gl/maplibre';
import { Status, type PopupInfo } from '../@types/project';
import 'maplibre-gl/dist/maplibre-gl.css';
import projectData from '../data/projectsGeo.json';

// Config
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

// Date format
const dateOptions: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
};
const dateFormat = new Intl.DateTimeFormat('en-US', dateOptions);

function MapLegend() {
  const statuses = [
    { borderColorClass: 'border-purple-dark', label: 'Completed Project' },
    { borderColorClass: 'border-green', label: 'Under Construction' },
    { borderColorClass: 'border-blue', label: 'In Planning' },
    { borderColorClass: 'border-orange', label: 'Stalled' },
  ];

  return (
    <div className="absolute left-4 bottom-4 z-10 bg-white p-2 text-sm rounded-lg">
      <span className="block mb-1 text-gray">2025 Projects: Status</span>

      <ul className="flex flex-col gap-3 p-2">
        {statuses.map((status) => (
          <li key={status.borderColorClass} className="flex gap-2 items-center">
            <div
              className={`border-2 ${status.borderColorClass} rounded-full h-0 w-6`}
            />
            {status.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectMap() {
  const mapRef = useRef<MapRef>(null);
  const [hoveredId, setHoveredId] = useState<number | string>();
  const [popupInfo, setPopupInfo] = useState<PopupInfo>();
  const [projectsStyle, setprojectsStyle] = useState<LineLayerSpecification>({
    id: 'projects-line',
    type: 'line',
    source: 'projects',
    layout: {
      'line-cap': 'round',
    },
    paint: {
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

  // Invisible layer with more forgiving hover detection for popups
  const projectsStyleInvisible: LineLayerSpecification = {
    id: 'projects-line-invisible',
    type: 'line',
    source: 'projects',
    layout: {
      'line-cap': 'round',
    },
    paint: {
      'line-opacity': 0,
      'line-translate': [0, -8],
      'line-width': 16,
    },
  };

  // Hacky way to use color variables
  const onMapLoad = () => {
    mapRef.current?.setGlobalStateProperty('purple', PURPLE_DARK);
    mapRef.current?.setGlobalStateProperty('green', GREEN);
    mapRef.current?.setGlobalStateProperty('blue', BLUE);
    mapRef.current?.setGlobalStateProperty('orange', ORANGE);

    setprojectsStyle({
      ...projectsStyle,
      paint: {
        ...projectsStyle.paint,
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
      },
    });
  };

  const onHover = (event: MapLayerMouseEvent) => {
    if (event.features?.length) {
      // If hovering over a feature

      // Fade all features
      // index is used by generateId below
      projects.features.forEach((_feature, index) => {
        mapRef.current?.setFeatureState(
          { source: 'projects', id: index },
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

      // Set popup if different feature (otherwise keep current position)
      if (hoveredId !== event.features[0].id) {
        setPopupInfo({
          longitude: event.lngLat.lng,
          latitude: event.lngLat.lat,
          name: event.features[0].properties.name,
          status: event.features[0].properties.status,
          miles: event.features[0].properties.miles,
          startDate: event.features[0].properties.start,
          endDate: event.features[0].properties.end,
        });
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
      // index is used by generateId below
      projects.features.forEach((_feature, index) => {
        mapRef.current?.setFeatureState(
          { source: 'projects', id: index },
          { active: false, hover: false },
        );
      });

      // Clear active feature
      setHoveredId(undefined);

      // Clear poupup
      setPopupInfo(undefined);
    }
  };

  // Cast as GeoJSON
  const projects = projectData as GeoJSON.FeatureCollection;

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      <MapLegend />

      <Map
        ref={mapRef}
        initialViewState={{
          longitude: -122.435,
          latitude: 37.775,
          zoom: 12,
        }}
        style={{ height: '100%', width: '100%' }}
        mapStyle={mapStyle}
        attributionControl={{ compact: true }}
        onLoad={onMapLoad}
        onMouseMove={onHover}
        interactiveLayerIds={['projects-line-invisible']}
      >
        <NavigationControl />

        {/* generateId uses each feature's array index as the id. Ideally we would use the id from the GeoJSON source, but this only works for integers. */}
        <Source
          id="projects"
          type="geojson"
          data={projects}
          buffer={200}
          generateId={true}
        >
          <Layer {...projectsStyle} />
          <Layer {...projectsStyleInvisible} />
        </Source>

        {popupInfo && (
          <Popup
            longitude={popupInfo.longitude}
            latitude={popupInfo.latitude}
            offset={-8}
            focusAfterOpen={false}
            onClose={() => setPopupInfo(undefined)}
          >
            <span className="block mx-4 mb-4 font-bold text-center">
              {popupInfo.name}
            </span>

            <ul>
              <li>Mileage: {popupInfo.miles} mi</li>
              <li>Status: {Status[popupInfo.status]}</li>
              <li>
                Start Date:{' '}
                {popupInfo.startDate &&
                  dateFormat.format(new Date(popupInfo.startDate))}
              </li>
              {popupInfo.endDate && (
                <li>
                  Completion Date:{' '}
                  {popupInfo.endDate &&
                    dateFormat.format(new Date(popupInfo.endDate))}
                </li>
              )}
            </ul>
          </Popup>
        )}
      </Map>
    </div>
  );
}

export default ProjectMap;
