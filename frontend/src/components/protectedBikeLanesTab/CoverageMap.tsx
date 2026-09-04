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
import { CITY_MAP, COLORS, MAP_CONFIG, type City } from '../../utils/constants';
import type { Legend } from '../../@types/map';
import type { CoverageGaps } from '../../@types/coverageGap';
import MapLegend from '../MapLegend';
import 'maplibre-gl/dist/maplibre-gl.css';

// Config
const mapStyle = import.meta.env.VITE_MAP_STYLE;

/**
 * A pre-styled polygon coverage map for rendering `coverageGaps{City}.json` data.
 * @param {GeoJSON.FeatureCollection} coverageGapsData The coverage-gap GeoJSON feature collection to render
 * @param {Legend} legend The content of the legend with `title` and `items`
 * @param {DataDrivenPropertyValueSpecification<ColorSpecification>} fillColorSpecification The `fill-color` value used by the fill layer
 * @param {DataDrivenPropertyValueSpecification<number>} fillOpacitySpecification The `fill-opacity` value used by the fill layer; defaults to a flat 0.5
 * @param {City} selectedCity The currently selected city, used for the map viewport
 */
function CoverageMap({
  coverageGapsData,
  legend,
  fillColorSpecification,
  fillOpacitySpecification = 0.5,
  selectedCity,
}: {
  coverageGapsData: CoverageGaps;
  legend: Legend;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
  fillOpacitySpecification?: DataDrivenPropertyValueSpecification<number>;
  selectedCity: City;
}) {
  const cityMapConfig = MAP_CONFIG[selectedCity];
  const boundaryData = CITY_MAP[selectedCity].boundaryData;
  const mapRef = useRef<MapRef>(null);

  const boundaryStyle: LineLayerSpecification = {
    id: 'city-boundary-line',
    type: 'line',
    source: 'city-boundary',
    paint: {
      'line-color': COLORS.GRAY_9,
      'line-width': 1,
    },
  };

  const coverageFillStyle: FillLayerSpecification = {
    id: 'coverage-gaps-fill',
    type: 'fill',
    source: 'coverage-gaps',
    paint: {
      'fill-color': fillColorSpecification,
      'fill-opacity': fillOpacitySpecification,
    },
  };

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      <MapLegend
        title={legend.title}
        items={legend.items}
        footerText={legend.footerText}
      />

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

        {selectedCity === 'Los Angeles' && (
          <Source id="city-boundary" type="geojson" data={boundaryData}>
            <Layer {...boundaryStyle} />
          </Source>
        )}

        <Source
          id="coverage-gaps"
          type="geojson"
          data={coverageGapsData}
          buffer={200}
        >
          <Layer {...coverageFillStyle} />
        </Source>
      </Map>
    </div>
  );
}

export default CoverageMap;
