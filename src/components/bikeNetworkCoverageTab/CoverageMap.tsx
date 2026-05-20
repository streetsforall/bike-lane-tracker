import { useRef } from 'react';
import Map, {
  Layer,
  NavigationControl,
  Source,
  type FillLayerSpecification,
  type LineLayerSpecification,
  type MapRef,
} from 'react-map-gl/maplibre';
import { COLORS, MAP_CONFIG } from '../../utils/constants';
import { useCity } from '../../context/useCity';
import type { LegendItem } from '../../@types/map';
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

function ProjectMap({
  networksGeoJson,
  gapsGeoJson,
}: {
  networksGeoJson: GeoJSON.FeatureCollection;
  gapsGeoJson: GeoJSON.FeatureCollection;
}) {
  const { selectedCity } = useCity();
  const cityMapConfig = MAP_CONFIG[selectedCity];
  const mapRef = useRef<MapRef>(null);

  // Compile legend
  const legendItems = [
    {
      symbol: (
        <div className="border-2 border-purple-dark rounded-full h-0 w-3" />
      ),
      label: 'Protected Lane',
    },
    {
      symbol: (
        <div className="bg-[rgba(255,28,28,0.2)] border-2 border-red rounded h-3 w-3" />
      ),
      label: 'Gap',
    },
  ];

  const legend = {
    title: 'Legend',
    items: legendItems,
  };

  const gapsFillStyle: FillLayerSpecification = {
    id: 'gaps-fill',
    type: 'fill',
    source: 'gaps',
    paint: {
      'fill-color': COLORS.RED,
      'fill-opacity': 0.2,
    },
  };

  const gapsLineStyle: LineLayerSpecification = {
    id: 'gaps-line',
    type: 'line',
    source: 'gaps',
    layout: {
      'line-join': 'round',
      'line-round-limit': 0,
    },
    paint: {
      'line-color': COLORS.RED,
      'line-width': 2,
    },
  };

  const networksStyle: LineLayerSpecification = {
    id: 'networks-line',
    type: 'line',
    source: 'projects',
    layout: {
      'line-cap': 'round',
    },
    paint: {
      'line-color': COLORS.PURPLE_DARK,
      'line-width': 3,
    },
  };

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      <MapLegend title={legend.title} items={legend.items} />

      <Map
        ref={mapRef}
        initialViewState={{
          longitude: cityMapConfig.INIT_LON,
          latitude: cityMapConfig.INIT_LAT,
          zoom: cityMapConfig.INIT_ZOOM,
        }}
        maxBounds={cityMapConfig.MAX_BOUNDS}
        minZoom={cityMapConfig.MIN_ZOOM}
        mapStyle={mapStyle}
        attributionControl={{ compact: true }}
        style={{ height: '100%', width: '100%' }}
      >
        <NavigationControl />

        <Source
          id="networks"
          type="geojson"
          data={networksGeoJson}
          buffer={200}
        >
          <Layer {...networksStyle} />
        </Source>

        <Source id="gaps" type="geojson" data={gapsGeoJson} buffer={200}>
          <Layer {...gapsFillStyle} />
          <Layer {...gapsLineStyle} />
        </Source>
      </Map>
    </div>
  );
}

export default ProjectMap;
