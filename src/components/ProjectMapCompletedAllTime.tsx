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
import { formatDate } from '../utils/formatting';
import { getPropertyFromCss } from '../utils/styling';
import { Status, type PopupInfo, type Project } from '../@types/project';
import 'maplibre-gl/dist/maplibre-gl.css';

// Config
const mapStyle = import.meta.env.VITE_MAP_STYLE;

const PURPLE_DARK = getPropertyFromCss('--color-purple-dark');
const GREEN = getPropertyFromCss('--color-green');
const BLUE = getPropertyFromCss('--color-blue');
const ORANGE = getPropertyFromCss('--color-orange');

function MapLegend() {
  const statuses = [
    { borderColorClass: 'border-purple-dark', label: '2025' },
    { borderColorClass: 'border-green', label: '2024' },
    { borderColorClass: 'border-blue', label: '2023' },
    { borderColorClass: 'border-orange', label: '2022' },
  ];

  return (
    <div className="absolute left-4 bottom-4 z-10 bg-white p-2 text-sm rounded-lg">
      <span className="block mb-1 text-gray">Year Completed</span>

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

function ProjectMapCompletedAllTime({ projects }: { projects: Project[] }) {
  const mapRef = useRef<MapRef>(null);
  const [hoveredId, setHoveredId] = useState<number | string>();
  const [popupInfo, setPopupInfo] = useState<PopupInfo>();

  const projectsStyle: LineLayerSpecification = {
    id: 'projects-line',
    type: 'line',
    source: 'projects',
    layout: {
      'line-cap': 'round',
    },
    paint: {
      'line-color': [
        'case',
        ['==', ['get', 'endYear'], 2025],
        PURPLE_DARK,
        ['==', ['get', 'endYear'], 2024],
        GREEN,
        ['==', ['get', 'endYear'], 2023],
        BLUE,
        ['==', ['get', 'endYear'], 2022],
        ORANGE,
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
  };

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
      'line-width': 16,
    },
  };

  const onHover = (event: MapLayerMouseEvent) => {
    if (event.features?.length) {
      // If hovering over a feature

      // Fade all features
      // index is used by generateId below
      projectsGeoJson.features.forEach((_feature, index) => {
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
      projectsGeoJson.features.forEach((_feature, index) => {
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

  // Add end year to each project (for styling)
  const projectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: projects.map((project) => {
      const endDate =
        project.properties.end && new Date(project.properties.end);
      const endYear = endDate && endDate.getFullYear();

      return {
        ...project,
        properties: {
          ...project.properties,
          endYear,
        },
      };
    }),
  };

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      <MapLegend />

      <Map
        ref={mapRef}
        initialViewState={{
          longitude: -122.435,
          latitude: 37.765,
          zoom: 11.8,
        }}
        maxBounds={[
          [-122.6926, 37.6239],
          [-122.2088, 37.8894],
        ]}
        minZoom={11}
        mapStyle={mapStyle}
        attributionControl={{ compact: true }}
        onMouseMove={onHover}
        interactiveLayerIds={['projects-line-invisible']}
        style={{ height: '100%', width: '100%' }}
      >
        <NavigationControl />

        {/* generateId uses each feature's array index as the id. Ideally we would use the id from the GeoJSON source, but this only works for integers. */}
        <Source
          id="projects"
          type="geojson"
          data={projectsGeoJson}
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
                {popupInfo.startDate && formatDate(popupInfo.startDate)}
              </li>
              {popupInfo.endDate && (
                <li>
                  Completion Date:{' '}
                  {popupInfo.endDate && formatDate(popupInfo.endDate)}
                </li>
              )}
            </ul>
          </Popup>
        )}
      </Map>
    </div>
  );
}

export default ProjectMapCompletedAllTime;
