import { useRef, useState } from 'react';
import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
  FilterSpecification,
} from 'maplibre-gl';
import Map, {
  Layer,
  NavigationControl,
  Popup,
  Source,
  type FillLayerSpecification,
  type LineLayerSpecification,
  type MapLayerMouseEvent,
  type MapRef,
} from 'react-map-gl/maplibre';
import { CITY_MAP, COLORS, MAP_CONFIG, type City } from '../../utils/constants';
import type { Legend } from '../../@types/map';
import type { CoverageGaps } from '../../@types/coverageGap';
import { STATUS_LABELS, type PopupInfo } from '../../@types/project';
import MapLegend from '../MapLegend';
import LayerToggle from './LayerToggle';
import 'maplibre-gl/dist/maplibre-gl.css';

export type LayerId = 'projects' | 'coverage';

// Config
const mapStyle = import.meta.env.VITE_MAP_STYLE;

const defaultLineWidthSpecification: DataDrivenPropertyValueSpecification<number> =
  ['case', ['boolean', ['feature-state', 'active'], false], 6, 3];

/**
 * A pre-styled map with two toggle-able layers: a project line layer and a
 * coverage-gap fill layer. Both layers share a single map instance; only one
 * is visible at a time, controlled by `activeLayer`.
 *
 * @param {City} selectedCity The currently selected city, used for the map viewport
 * @param {LayerId} activeLayer Which layer is currently visible
 * @param {(layer: LayerId) => void} onActiveLayerChange Called when the user toggles the visible layer
 * @param {GeoJSON.FeatureCollection} projectsGeoJson The project GeoJSON feature collection to render on the projects layer
 * @param {Legend} projectsLegend The legend shown when the projects layer is active
 * @param {DataDrivenPropertyValueSpecification<ColorSpecification>} lineColorSpecification The `line-color` value of the projects layer
 * @param {DataDrivenPropertyValueSpecification<number>} [lineWidthSpecification] The `line-width` value of the projects layer; defaults to a fixed width with a wider active/hover state
 * @param {boolean} [showStatus] Whether to show the Status row in the project feature popup; defaults to `true`
 * @param {FilterSpecification} [interactiveFilter] The `filter` value applied to the invisible interactive projects layer used for hover/popup detection; defaults to `true` (all features interactive)
 * @param {GeoJSON.FeatureCollection} coverageGapsData The coverage-gap GeoJSON feature collection to render on the coverage layer
 * @param {Legend} coverageLegend The legend shown when the coverage layer is active
 * @param {DataDrivenPropertyValueSpecification<ColorSpecification>} fillColorSpecification The `fill-color` value of the coverage layer
 * @param {DataDrivenPropertyValueSpecification<number>} [fillOpacitySpecification] The `fill-opacity` value of the coverage layer; defaults to a flat 0.5
 */
function ProjectCoverageMap({
  selectedCity,
  activeLayer,
  onActiveLayerChange,
  projectsGeoJson,
  projectsLegend,
  lineColorSpecification,
  lineWidthSpecification = defaultLineWidthSpecification,
  showStatus = true,
  interactiveFilter = true,
  coverageGapsData,
  coverageLegend,
  fillColorSpecification,
  fillOpacitySpecification = 0.5,
}: {
  selectedCity: City;
  activeLayer: LayerId;
  onActiveLayerChange: (layer: LayerId) => void;
  projectsGeoJson: GeoJSON.FeatureCollection;
  projectsLegend: Legend;
  lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
  lineWidthSpecification?: DataDrivenPropertyValueSpecification<number>;
  showStatus?: boolean;
  interactiveFilter?: FilterSpecification;
  coverageGapsData: CoverageGaps;
  coverageLegend: Legend;
  fillColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification>;
  fillOpacitySpecification?: DataDrivenPropertyValueSpecification<number>;
}) {
  const cityMapConfig = MAP_CONFIG[selectedCity];
  const boundaryData = CITY_MAP[selectedCity].boundaryData;
  const mapRef = useRef<MapRef>(null);
  const [hoveredId, setHoveredId] = useState<number | string>();
  const [popupInfo, setPopupInfo] = useState<PopupInfo>();

  const boundaryFillStyle: FillLayerSpecification = {
    id: 'city-boundary-fill',
    type: 'fill',
    source: 'city-boundary',
    paint: {
      'fill-color': COLORS.GRAY_LIGHT,
      'fill-opacity': 0.25,
    },
  };

  const boundaryStyle: LineLayerSpecification = {
    id: 'city-boundary-line',
    type: 'line',
    source: 'city-boundary',
    paint: {
      'line-color': COLORS.GRAY_9,
      'line-width': 1,
    },
  };

  const projectsStyle: LineLayerSpecification = {
    id: 'projects-line',
    type: 'line',
    source: 'projects',
    layout: {
      'line-cap': 'round',
      visibility: activeLayer === 'projects' ? 'visible' : 'none',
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
        0.75,
      ],
      'line-width': lineWidthSpecification,
    },
  };

  // Invisible layer with more forgiving hover detection for popups
  const projectsStyleInvisible: LineLayerSpecification = {
    id: 'projects-line-invisible',
    type: 'line',
    source: 'projects',
    filter: interactiveFilter,
    layout: {
      'line-cap': 'round',
      visibility: activeLayer === 'projects' ? 'visible' : 'none',
    },
    paint: {
      'line-opacity': 0,
      'line-width': 12,
    },
  };

  const coverageFillStyle: FillLayerSpecification = {
    id: 'coverage-gaps-fill',
    type: 'fill',
    source: 'coverage-gaps',
    layout: {
      visibility: activeLayer === 'coverage' ? 'visible' : 'none',
    },
    paint: {
      'fill-color': fillColorSpecification,
      'fill-opacity': fillOpacitySpecification,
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
        const completedYear = event.features[0].properties?.completionYear;
        const completedMonth = event.features[0].properties?.completionMonth;
        let completedLabel = '';
        if (completedMonth && completedYear) {
          completedLabel = `${completedMonth}/${completedYear}`;
        } else if (completedYear) {
          completedLabel = `${completedYear}`;
        } else {
          completedLabel = 'N/A';
        }

        setPopupInfo({
          longitude: event.lngLat.lng,
          latitude: event.lngLat.lat,
          name: event.features[0].properties?.streetName,
          projectName: event.features[0].properties?.projectName,
          projectUrl: event.features[0].properties?.projectUrl,
          status: event.features[0].properties?.status,
          miles: event.features[0].properties?.laneMiles,
          completedLabel,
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

  const legend = activeLayer === 'projects' ? projectsLegend : coverageLegend;

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      <LayerToggle active={activeLayer} onChange={onActiveLayerChange} />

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
        onMouseMove={onHover}
        interactiveLayerIds={['projects-line-invisible']}
        style={{ height: '100%', width: '100%' }}
      >
        <NavigationControl />

        {selectedCity === 'Los Angeles' && (
          <Source id="city-boundary" type="geojson" data={boundaryData}>
            <Layer {...boundaryFillStyle} />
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

        {activeLayer === 'projects' && popupInfo && (
          <Popup
            longitude={popupInfo.longitude}
            latitude={popupInfo.latitude}
            offset={-8}
            focusAfterOpen={false}
            onClose={() => setPopupInfo(undefined)}
          >
            <div className="mx-auto flex w-full flex-col items-start px-1 py-1 text-left">
              <span className="mb-4 block w-full text-center font-bold">
                {popupInfo.name}
              </span>

              <table className="w-auto border-separate border-spacing-y-2 text-sm">
                <tbody>
                  <tr>
                    <th className="whitespace-nowrap pr-3 text-left align-top font-medium text-gray">
                      Lane Miles
                    </th>
                    <td className="text-wrap text-left align-top text-gray-dark">
                      {popupInfo.miles?.toFixed(2)} mi
                    </td>
                  </tr>
                  {showStatus && (
                    <tr>
                      <th className="whitespace-nowrap pr-3 text-left align-top font-medium text-gray">
                        Status
                      </th>
                      <td className="text-wrap text-left align-top text-gray-dark">
                        {STATUS_LABELS[popupInfo.status]}
                      </td>
                    </tr>
                  )}
                  {popupInfo.projectName && popupInfo.projectUrl && (
                    <tr>
                      <th className="whitespace-nowrap pr-3 text-left align-top font-medium text-gray">
                        Project
                      </th>
                      <td className="text-wrap text-left align-top text-blue">
                        <a
                          href={popupInfo.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue"
                        >
                          {popupInfo.projectName}
                        </a>
                      </td>
                    </tr>
                  )}
                  {/* if status is complete */}
                  {STATUS_LABELS[popupInfo.status] ===
                    STATUS_LABELS.complete && (
                    <tr>
                      <th className="whitespace-nowrap pr-3 text-left align-top font-medium text-gray">
                        Completed
                      </th>
                      <td className="text-wrap text-left align-top text-gray-dark">
                        {popupInfo.completedLabel}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}

export default ProjectCoverageMap;
