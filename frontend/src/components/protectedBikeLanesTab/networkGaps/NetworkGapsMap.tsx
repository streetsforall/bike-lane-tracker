import { useRef } from 'react';
import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import Map, {
  Layer,
  NavigationControl,
  Source,
  type FillLayerSpecification,
  type LineLayerSpecification,
  type MapRef,
} from 'react-map-gl/maplibre';
import { COLORS, MAP_CONFIG, type City } from '../../../utils/constants';
import type { CoverageGaps } from '../../../@types/coverageGap';
import MapLegend from '../../MapLegend';
import 'maplibre-gl/dist/maplibre-gl.css';

// Config
const mapStyle = import.meta.env.VITE_MAP_STYLE;

function NetworkGapsMap({
  coverageGapsData,
  selectedCity,
}: {
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  const cityMapConfig = MAP_CONFIG[selectedCity];
  const mapRef = useRef<MapRef>(null);

  const legend = {
    title: 'Legend',
    items: [
      {
        symbol: (
          <div className="bg-[rgba(84,178,116,0.35)] border-2 border-green rounded h-3 w-3" />
        ),
        label: 'Within .25 mi of a completed protected lane',
      },
      {
        symbol: (
          <div className="bg-[rgba(255,28,28,0.2)] border-2 border-red rounded h-3 w-3" />
        ),
        label: 'Not within .25 mi',
      },
    ],
  };

  // Isolated so a future status-colored variant (matching the status-color
  // convention used for upcoming projects) can swap this expression alone.
  // Kept in sync with isFullyCovered() in utils/calculations.ts.
  const fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      [
        'all',
        ['boolean', ['get', 'covered'], false],
        ['==', ['get', 'status'], 'complete'],
      ],
      COLORS.GREEN,
      COLORS.RED,
    ];

  const coverageFillStyle: FillLayerSpecification = {
    id: 'coverage-gaps-fill',
    type: 'fill',
    source: 'coverage-gaps',
    paint: {
      'fill-color': fillColorSpecification,
      'fill-opacity': 0.35,
    },
  };

  const coverageLineStyle: LineLayerSpecification = {
    id: 'coverage-gaps-line',
    type: 'line',
    source: 'coverage-gaps',
    paint: {
      'line-color': fillColorSpecification,
      'line-width': 1,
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
          id="coverage-gaps"
          type="geojson"
          data={coverageGapsData}
          buffer={200}
        >
          <Layer {...coverageFillStyle} />
          <Layer {...coverageLineStyle} />
        </Source>
      </Map>
    </div>
  );
}

export default NetworkGapsMap;
