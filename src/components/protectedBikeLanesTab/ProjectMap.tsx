import { useRef, useState } from 'react';
import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import Map, {
  Layer,
  NavigationControl,
  Popup,
  Source,
  type LineLayerSpecification,
  type MapLayerMouseEvent,
  type MapRef,
} from 'react-map-gl/maplibre';
import {
  INIT_LAT,
  INIT_LON,
  INIT_ZOOM,
  MAX_BOUNDS,
} from '../../utils/constants';
import type { Legend, LegendItem } from '../../@types/map';
import { Status, type PopupInfo } from '../../@types/rawProject';
import 'maplibre-gl/dist/maplibre-gl.css';

// Config
const mapStyle = import.meta.env.VITE_MAP_STYLE;

function MapLegend({ title, items }: { title: string; items: LegendItem[] }) {
  return (
    <div className="absolute left-4 bottom-4 z-10 bg-white p-2 text-sm rounded-lg">
      <span className="block mb-1 text-gray">{title}</span>

      <ul className="flex flex-col gap-3 p-2">
        {items.map((item, index) => (
          <li key={index} className="flex gap-2 items-center">
            {item.symbol}
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A pre-styled project map
 * @param {GeoJSON.FeatureCollection} geoJson The GeoJSON feature collection that should be rendered on the map
 * @param {Legend} legend The content of the legend with `title` and `items`; `items` is an array of objects, each with a `symbol` property that can be an element that is a visual reprentation and a `label` property that defines it
 * @param {DataDrivenPropertyValueSpecification<ColorSpecification>} lineColorSpecification The `line-color` value of the `paint` property in the Maplibre style specification, used for dynamic styling of the map layer
 */
function ProjectMap({
  geoJson,
  legend,
  lineColorSpecification,
}: {
  geoJson: GeoJSON.FeatureCollection;
  legend: Legend;
  lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
}) {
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
      'line-color': lineColorSpecification,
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
      geoJson.features.forEach((_feature, index) => {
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
        // label creation logic
        const updateYear = event.features[0].properties.update_year;
        const updateMonth = event.features[0].properties.update_month;
        const installYear = event.features[0].properties.install_year;
        const installMonth = event.features[0].properties.install_month;
        const completedYear = event.features[0].properties.completion_year;
        const completedMonth =
          updateYear > installYear ? updateMonth : installMonth;

        let dateString = '';
        if (completedMonth && completedYear) {
          dateString = `${completedMonth}/${completedYear}`;
        } else if (completedYear) {
          dateString = `${completedYear}`;
        } else {
          dateString = 'N/A';
        }

        setPopupInfo({
          longitude: event.lngLat.lng,
          latitude: event.lngLat.lat,
          name: event.features[0].properties.street_name,
          status: event.features[0].properties.status,
          miles: event.features[0].properties.length_miles,
          updateDate: dateString, // TODO: better way to do this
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
      geoJson.features.forEach((_feature, index) => {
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

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      <MapLegend title={legend.title} items={legend.items} />

      <Map
        ref={mapRef}
        initialViewState={{
          longitude: INIT_LON,
          latitude: INIT_LAT,
          zoom: INIT_ZOOM,
        }}
        maxBounds={MAX_BOUNDS}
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
          data={geoJson}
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
              <li>Mileage: {popupInfo.miles.toFixed(2)} mi</li>
              <li>Status: {Status[popupInfo.status]}</li>
              <li>Updated At: {popupInfo.updateDate}</li>
            </ul>
          </Popup>
        )}
      </Map>
    </div>
  );
}

export default ProjectMap;
