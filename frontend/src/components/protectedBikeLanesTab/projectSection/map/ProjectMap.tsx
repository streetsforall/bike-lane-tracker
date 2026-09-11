import { useRef, useState } from 'react';
import type { DataDrivenPropertyValueSpecification } from 'maplibre-gl';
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
import {
  CITY_MAP,
  COLORS,
  MAP_CONFIG,
  type City,
} from '../../../../utils/constants';
import type { CoverageChoice } from '../../../../@types/map';
import type { CoverageGaps } from '../../../../@types/coverageGap';
import { STATUS_LABELS, type PopupInfo } from '../../../../@types/project';
import MapLegend from '../../../shared/MapLegend';
import LayerToggle from './LayerToggle';
import { getCompletedProjectLayerConfig } from './layerConfigs/completedProjectLayerConfig';
import { getPipelineProjectLayerConfig } from './layerConfigs/pipelineProjectLayerConfig';
import { getCompletedCoverageLayerConfig } from './layerConfigs/completedCoverageLayerConfig';
import { getPipelineCoverageLayerConfig } from './layerConfigs/pipelineCoverageLayerConfig';
import { getHighInjuryNetworkLayerConfig } from './layerConfigs/highInjuryNetworkLayerConfig';
import 'maplibre-gl/dist/maplibre-gl.css';

type LineSourceId = 'completed-projects' | 'pipeline-projects';

// Config
const mapStyle = import.meta.env.VITE_MAP_STYLE;

const defaultLineWidthSpecification: DataDrivenPropertyValueSpecification<number> =
  ['case', ['boolean', ['feature-state', 'active'], false], 6, 3];

const lineOpacitySpecification: DataDrivenPropertyValueSpecification<number> = [
  'case',
  ['boolean', ['feature-state', 'hover'], false],
  ['case', ['boolean', ['feature-state', 'active'], false], 1, 0.25],
  0.75,
];

/**
 * A pre-styled map with independently toggle-able layers: a Completed
 * project line layer, a Pipeline project line layer, and a Coverage fill
 * layer (itself switchable between a Completed and a Pipeline view).
 *
 * @param {City} selectedCity The currently selected city, used for the map viewport
 * @param {boolean} completedOn Whether the Completed project line layer is visible
 * @param {boolean} pipelineOn Whether the Pipeline project line layer is visible
 * @param {boolean} coverageOn Whether the Coverage fill layer is visible
 * @param {CoverageChoice} coverageChoice Which coverage view (Completed or Pipeline) is shown while Coverage is on
 * @param {boolean} highInjuryNetworkOn Whether the High Injury Network line layer is visible
 * @param {() => void} onToggleCompleted Called when the user toggles the Completed layer
 * @param {() => void} onTogglePipeline Called when the user toggles the Pipeline layer
 * @param {() => void} onToggleCoverage Called when the user toggles the Coverage layer
 * @param {(choice: CoverageChoice) => void} onCoverageChoiceChange Called when the user switches the Coverage sub-choice
 * @param {() => void} onToggleHighInjuryNetwork Called when the user toggles the High Injury Network layer
 * @param {GeoJSON.FeatureCollection} completedProjectsGeoJson The completed-project GeoJSON feature collection
 * @param {GeoJSON.FeatureCollection} pipelineProjectsGeoJson The pipeline-project GeoJSON feature collection
 * @param {CoverageGaps} coverageGapsData The coverage-gap GeoJSON feature collection to render on the coverage layer
 */
function ProjectMap({
  selectedCity,
  completedOn,
  pipelineOn,
  coverageOn,
  coverageChoice,
  highInjuryNetworkOn,
  onToggleCompleted,
  onTogglePipeline,
  onToggleCoverage,
  onCoverageChoiceChange,
  onToggleHighInjuryNetwork,
  completedProjectsGeoJson,
  pipelineProjectsGeoJson,
  coverageGapsData,
}: {
  selectedCity: City;
  completedOn: boolean;
  pipelineOn: boolean;
  coverageOn: boolean;
  coverageChoice: CoverageChoice;
  highInjuryNetworkOn: boolean;
  onToggleCompleted: () => void;
  onTogglePipeline: () => void;
  onToggleCoverage: () => void;
  onCoverageChoiceChange: (choice: CoverageChoice) => void;
  onToggleHighInjuryNetwork: () => void;
  completedProjectsGeoJson: GeoJSON.FeatureCollection;
  pipelineProjectsGeoJson: GeoJSON.FeatureCollection;
  coverageGapsData: CoverageGaps;
}) {
  // configuration for the city map
  const cityMapConfig = MAP_CONFIG[selectedCity];
  const boundaryData = CITY_MAP[selectedCity].boundaryData;
  const highInjuryNetworkData = CITY_MAP[selectedCity].highInjuryNetworkData;
  const mapRef = useRef<MapRef>(null);

  // states
  const [hoveredFeature, setHoveredFeature] = useState<{
    source: LineSourceId;
    id: number | string;
  }>();
  const [popupInfo, setPopupInfo] = useState<PopupInfo>();

  // map layer configurations
  const {
    legend: completedProjectsLegend,
    lineColorSpecification: completedLineColor,
  } = getCompletedProjectLayerConfig();
  const {
    legend: pipelineProjectsLegend,
    lineColorSpecification: pipelineLineColor,
    lineWidthSpecification: pipelineLineWidth,
  } = getPipelineProjectLayerConfig();
  const {
    legend: completedCoverageLegend,
    fillColorSpecification: completedFillColor,
  } = getCompletedCoverageLayerConfig();
  const {
    legend: pipelineCoverageLegend,
    fillColorSpecification: pipelineFillColor,
  } = getPipelineCoverageLayerConfig();
  const {
    legend: highInjuryNetworkLegend,
    lineColorSpecification: highInjuryNetworkLineColor,
    lineWidthSpecification: highInjuryNetworkLineWidth,
    lineOpacitySpecification: highInjuryNetworkLineOpacity,
  } = getHighInjuryNetworkLayerConfig();

  // determine which coverage layer to display based on the user's choice
  const coverageLegend =
    coverageChoice === 'completed'
      ? completedCoverageLegend
      : pipelineCoverageLegend;
  const coverageFillColor =
    coverageChoice === 'completed' ? completedFillColor : pipelineFillColor;
  const coverageFillOpacity = 0.5;

  // boundary layer styles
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

  // high injury network layer style
  const highInjuryNetworkLineStyle: LineLayerSpecification = {
    id: 'high-injury-network-line',
    type: 'line',
    source: 'high-injury-network',
    layout: {
      'line-cap': 'round',
      visibility: highInjuryNetworkOn ? 'visible' : 'none',
    },
    paint: {
      'line-color': highInjuryNetworkLineColor,
      'line-width': highInjuryNetworkLineWidth,
      'line-opacity': highInjuryNetworkLineOpacity,
    },
  };

  // coverage layer styles
  const coverageFillStyle: FillLayerSpecification = {
    id: 'coverage-gaps-fill',
    type: 'fill',
    source: 'coverage-gaps',
    layout: {
      visibility: coverageOn ? 'visible' : 'none',
    },
    paint: {
      'fill-color': coverageFillColor,
      'fill-opacity': coverageFillOpacity,
    },
  };

  // completed projects line layer style
  const completedLineStyle: LineLayerSpecification = {
    id: 'completed-projects-line',
    type: 'line',
    source: 'completed-projects',
    layout: {
      'line-cap': 'round',
      visibility: completedOn ? 'visible' : 'none',
    },
    paint: {
      'line-color': completedLineColor,
      'line-opacity': lineOpacitySpecification,
      'line-width': defaultLineWidthSpecification,
    },
  };

  // invisible completed projects line layer for better hover detection
  const completedLineInvisibleStyle: LineLayerSpecification = {
    id: 'completed-projects-line-invisible',
    type: 'line',
    source: 'completed-projects',
    layout: {
      'line-cap': 'round',
      visibility: completedOn ? 'visible' : 'none',
    },
    paint: {
      'line-opacity': 0,
      'line-width': 12,
    },
  };

  // pipeline projects line layer style
  const pipelineLineStyle: LineLayerSpecification = {
    id: 'pipeline-projects-line',
    type: 'line',
    source: 'pipeline-projects',
    layout: {
      'line-cap': 'round',
      visibility: pipelineOn ? 'visible' : 'none',
    },
    paint: {
      'line-color': pipelineLineColor,
      'line-opacity': lineOpacitySpecification,
      'line-width': pipelineLineWidth,
    },
  };

  // invisible pipeline projects line layer for better hover detection
  const pipelineLineInvisibleStyle: LineLayerSpecification = {
    id: 'pipeline-projects-line-invisible',
    type: 'line',
    source: 'pipeline-projects',
    layout: {
      'line-cap': 'round',
      visibility: pipelineOn ? 'visible' : 'none',
    },
    paint: {
      'line-opacity': 0,
      'line-width': 12,
    },
  };

  // hover event handler for map features
  const onHover = (event: MapLayerMouseEvent) => {
    if (event.features?.length) {
      // If hovering over a feature
      const feature = event.features[0];
      const source = feature.source as LineSourceId;

      // Fade all features in both sources
      // index is used by generateId below
      completedProjectsGeoJson.features.forEach((_feature, index) => {
        mapRef.current?.setFeatureState(
          { source: 'completed-projects', id: index },
          { hover: true },
        );
      });
      pipelineProjectsGeoJson.features.forEach((_feature, index) => {
        mapRef.current?.setFeatureState(
          { source: 'pipeline-projects', id: index },
          { hover: true },
        );
      });

      // Replace any previous feature
      if (hoveredFeature) {
        mapRef.current?.setFeatureState(
          { source: hoveredFeature.source, id: hoveredFeature.id },
          { active: false },
        );
      }

      // Set popup if different feature (otherwise keep current position)
      if (
        hoveredFeature?.source !== source ||
        hoveredFeature?.id !== feature.id
      ) {
        const completedYear = feature.properties?.completionYear;
        const completedMonth = feature.properties?.completionMonth;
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
          name: feature.properties?.streetName,
          projectName: feature.properties?.projectName,
          projectUrl: feature.properties?.projectUrl,
          status: feature.properties?.status,
          miles: feature.properties?.laneMiles,
          completedLabel,
          showStatus: source !== 'completed-projects',
        });
      }

      // Activate hovered feature
      setHoveredFeature({ source, id: feature.id! });
      mapRef.current?.setFeatureState(
        { source, id: feature.id! },
        { active: true },
      );
    } else {
      // Reset all feature states when not hovering over any feature
      completedProjectsGeoJson.features.forEach((_feature, index) => {
        mapRef.current?.setFeatureState(
          { source: 'completed-projects', id: index },
          { active: false, hover: false },
        );
      });
      pipelineProjectsGeoJson.features.forEach((_feature, index) => {
        mapRef.current?.setFeatureState(
          { source: 'pipeline-projects', id: index },
          { active: false, hover: false },
        );
      });

      // Clear active feature
      setHoveredFeature(undefined);

      // Clear popup
      setPopupInfo(undefined);
    }
  };

  const projectStatusItems = [
    ...(completedOn ? completedProjectsLegend.items : []),
    ...(pipelineOn ? pipelineProjectsLegend.items : []),
  ];

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      <LayerToggle
        completedOn={completedOn}
        pipelineOn={pipelineOn}
        coverageOn={coverageOn}
        coverageChoice={coverageChoice}
        highInjuryNetworkOn={highInjuryNetworkOn}
        onToggleCompleted={onToggleCompleted}
        onTogglePipeline={onTogglePipeline}
        onToggleCoverage={onToggleCoverage}
        onCoverageChoiceChange={onCoverageChoiceChange}
        onToggleHighInjuryNetwork={onToggleHighInjuryNetwork}
      />

      <div className="absolute left-4 bottom-4 z-10 flex flex-col gap-2">
        {projectStatusItems.length > 0 && (
          <MapLegend title="Project Status" items={projectStatusItems} />
        )}

        {highInjuryNetworkOn && (
          <MapLegend
            title={highInjuryNetworkLegend.title}
            items={highInjuryNetworkLegend.items}
          />
        )}

        {coverageOn && (
          <MapLegend
            title="Project Status Within 1/4 mile"
            items={coverageLegend.items}
          />
        )}
      </div>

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
        interactiveLayerIds={[
          'completed-projects-line-invisible',
          'pipeline-projects-line-invisible',
        ]}
        style={{ height: '100%', width: '100%' }}
      >
        <NavigationControl />

        <Source id="city-boundary" type="geojson" data={boundaryData}>
          <Layer {...boundaryFillStyle} />
          <Layer {...boundaryStyle} />
        </Source>

        <Source
          id="coverage-gaps"
          type="geojson"
          data={coverageGapsData}
          buffer={200}
        >
          <Layer {...coverageFillStyle} />
        </Source>

        <Source
          id="high-injury-network"
          type="geojson"
          data={highInjuryNetworkData}
          buffer={200}
        >
          <Layer {...highInjuryNetworkLineStyle} />
        </Source>

        {/* generateId uses each feature's array index as the id. Ideally we would use the id from the GeoJSON source, but this only works for integers. */}
        <Source
          id="completed-projects"
          type="geojson"
          data={completedProjectsGeoJson}
          buffer={200}
          generateId={true}
        >
          <Layer {...completedLineStyle} />
          <Layer {...completedLineInvisibleStyle} />
        </Source>

        <Source
          id="pipeline-projects"
          type="geojson"
          data={pipelineProjectsGeoJson}
          buffer={200}
          generateId={true}
        >
          <Layer {...pipelineLineStyle} />
          <Layer {...pipelineLineInvisibleStyle} />
        </Source>

        {popupInfo && (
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
                  {popupInfo.showStatus && (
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

export default ProjectMap;
