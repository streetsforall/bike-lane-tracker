import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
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
  type LngLat,
  type MapGeoJSONFeature,
  type MapLayerMouseEvent,
  type MapRef,
} from 'react-map-gl/maplibre';
import {
  COLORS,
  COVERAGE_FILL_OPACITY,
  MAP_CONFIG,
  type City,
} from '../../utils/constants';
import type {
  ConnectivityLayerConfig,
  ConnectivityLayerKey,
  CoverageLayerKey,
  LegendItem,
  NetworkLayerKey,
} from '../../@types/map';
import type { CoverageGaps } from '../../@types/coverageGap';
import type { NetworkConnectivityTract } from '../../@types/networkConnectivity';
import {
  BIKEWAY_CLASS_LABELS,
  STATUS_LABELS,
  type PopupInfo,
} from '../../@types/project';
import { formatMonthYear } from '../../utils/formatting';
import { getAreaOutsideBoundary } from '../../utils/geometry';
import MapLegend from '../shared/MapLegend';
import LayerToggle from './LayerToggle';
import { getCompletedProjectLayerConfig } from './layerConfigs/completedProjectLayerConfig';
import { getPipelineProjectLayerConfig } from './layerConfigs/pipelineProjectLayerConfig';
import { getGapProjectLayerConfig } from './layerConfigs/gapProjectLayerConfig';
import { getCompletedCoverageLayerConfig } from './layerConfigs/completedCoverageLayerConfig';
import { getPipelineCoverageLayerConfig } from './layerConfigs/pipelineCoverageLayerConfig';
import { getPopDensityCoverageLayerConfig } from './layerConfigs/popDensityCoverageLayerConfig';
import { getConnectivityCoverageLayerConfig } from './layerConfigs/connectivityCoverageLayerConfig';
import { getHighInjuryNetworkLayerConfig } from './layerConfigs/highInjuryNetworkLayerConfig';
import 'maplibre-gl/dist/maplibre-gl.css';

type LineSourceId = 'completed-projects' | 'pipeline-projects' | 'gap-projects';

const LINE_SOURCE_IDS: LineSourceId[] = [
  'completed-projects',
  'pipeline-projects',
  'gap-projects',
];

// Config
const mapStyle = import.meta.env.VITE_MAP_STYLE;

// MAP_CONFIG zooms are tuned for the full-size map, whose height is capped at
// this size (max-h-[640px] below).
const FULL_MAP_SIZE_PX = 640;

// The city nearly fills the full-size map edge to edge, so smaller maps zoom
// out further to give it some breathing room.
const SMALL_MAP_ZOOM_PADDING = 0.2;

// // Phones and tablets: one finger scrolls the page and two fingers move the
// // map, so the map doesn't trap people scrolling past it
// const IS_TOUCH_DEVICE =
//   typeof window !== 'undefined' &&
//   window.matchMedia('(hover: none) and (pointer: coarse)').matches;

// How long a hover popup lingers after the pointer leaves its line, giving
// the user time to move onto the popup (e.g. to click the project link).
const POPUP_HIDE_DELAY_MS = 300;

const defaultLineWidthSpecification: DataDrivenPropertyValueSpecification<number> =
  ['case', ['boolean', ['feature-state', 'active'], false], 6, 3];

const lineOpacitySpecification: DataDrivenPropertyValueSpecification<number> = [
  'case',
  ['boolean', ['feature-state', 'hover'], false],
  ['case', ['boolean', ['feature-state', 'active'], false], 1, 0.25],
  0.8,
];

const withGlow = (
  line: LineLayerSpecification,
  paint: LineLayerSpecification['paint'] = {},
): LineLayerSpecification => ({
  ...line,
  id: `${line.id}-glow`,
  paint: {
    'line-color': '#ffffff',
    'line-width': 7,
    'line-blur': 3,
    'line-opacity': 0.7,
    ...paint,
  },
});

// Static, zero-argument layer configs: computed once at module load rather
// than on every ProjectMap render.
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
  legend: gapProjectsLegend,
  lineColorSpecification: gapLineColor,
  lineWidthSpecification: gapLineWidth,
} = getGapProjectLayerConfig();
const {
  legend: highInjuryNetworkLegend,
  lineColorSpecification: highInjuryNetworkLineColor,
  lineWidthSpecification: highInjuryNetworkLineWidth,
  lineOpacitySpecification: highInjuryNetworkLineOpacity,
} = getHighInjuryNetworkLayerConfig();
const completedCoverageLayerConfig = getCompletedCoverageLayerConfig();
const pipelineCoverageLayerConfig = getPipelineCoverageLayerConfig();
const connectivityLayerConfigs: Record<
  ConnectivityLayerKey,
  ConnectivityLayerConfig
> = {
  built: getConnectivityCoverageLayerConfig('built'),
  planned: getConnectivityCoverageLayerConfig('planned'),
  gapsClosed: getConnectivityCoverageLayerConfig('gapsClosed'),
};

/**
 * A pre-styled map with independently toggle-able layers: a Completed
 * project line layer, a Pipeline project line layer, a Critical Gap line
 * layer, and independently toggle-able 1/4 mi Coverage fill layers
 *
 * @param {City} selectedCity The currently selected city, used for the map viewport
 * @param {Record<NetworkLayerKey, boolean>} networkLayers Which of the Completed/Pipeline/Critical Gap/High Injury Network line layers are visible
 * @param {(key: NetworkLayerKey) => void} onToggleNetworkLayer Called when the user toggles a Network layer
 * @param {boolean} hasGapData Whether the selected city has any Critical Gap projects, gating the Gap toggle/legend
 * @param {Record<CoverageLayerKey, boolean>} coverageLayers Which of the Completed/Pipeline/Density coverage fill layers are visible
 * @param {(key: CoverageLayerKey) => void} onToggleCoverageLayer Called when the user toggles a Coverage layer
 * @param {ConnectivityLayerKey | null} connectivityLayer Which connectivity fill layer is visible, if any
 * @param {(key: ConnectivityLayerKey | null) => void} onConnectivityLayerChange Called when the user picks (or clears) a Connectivity layer
 * @param {GeoJSON.FeatureCollection} completedProjectsGeoJson The completed-project GeoJSON feature collection
 * @param {GeoJSON.FeatureCollection} pipelineProjectsGeoJson The pipeline-project GeoJSON feature collection
 * @param {GeoJSON.FeatureCollection} gapProjectsGeoJson The Critical Gap project GeoJSON feature collection
 * @param {CoverageGaps} coverageGapsData The coverage-gap GeoJSON feature collection to render on the coverage layer
 * @param {NetworkConnectivityTract[]} connectivityTractsData Each census tract's connectivity scores, joined onto the coverage-gap pieces for the Connectivity layers
 * @param {GeoJSON.FeatureCollection} boundaryData The city boundary
 * @param {GeoJSON.FeatureCollection} highInjuryNetworkData The High Injury Network line GeoJSON feature collection
 */
function ProjectMap({
  selectedCity,
  networkLayers,
  onToggleNetworkLayer,
  hasGapData,
  coverageLayers,
  onToggleCoverageLayer,
  connectivityLayer,
  onConnectivityLayerChange,
  completedProjectsGeoJson,
  pipelineProjectsGeoJson,
  gapProjectsGeoJson,
  coverageGapsData,
  connectivityTractsData,
  boundaryData,
  highInjuryNetworkData,
}: {
  selectedCity: City;
  networkLayers: Record<NetworkLayerKey, boolean>;
  onToggleNetworkLayer: (key: NetworkLayerKey) => void;
  hasGapData: boolean;
  coverageLayers: Record<CoverageLayerKey, boolean>;
  onToggleCoverageLayer: (key: CoverageLayerKey) => void;
  connectivityLayer: ConnectivityLayerKey | null;
  onConnectivityLayerChange: (key: ConnectivityLayerKey | null) => void;
  completedProjectsGeoJson: GeoJSON.FeatureCollection;
  pipelineProjectsGeoJson: GeoJSON.FeatureCollection;
  gapProjectsGeoJson: GeoJSON.FeatureCollection;
  coverageGapsData: CoverageGaps;
  connectivityTractsData: NetworkConnectivityTract[];
  boundaryData: GeoJSON.FeatureCollection;
  highInjuryNetworkData: GeoJSON.FeatureCollection;
}) {
  const {
    completed: completedOn,
    pipeline: pipelineOn,
    gap: gapOn,
    highInjuryNetwork: highInjuryNetworkOn,
  } = networkLayers;
  const {
    completed: completedCoverageOn,
    pipeline: pipelineCoverageOn,
    density: densityOn,
  } = coverageLayers;

  // configuration for the city map
  const cityMapConfig = MAP_CONFIG[selectedCity];
  const outsideBoundaryData = useMemo(
    () => getAreaOutsideBoundary(boundaryData),
    [boundaryData],
  );
  const mapRef = useRef<MapRef>(null);

  // The map's rendered size, measured before the map mounts. This code
  // ensures smaller maps (small screens) start zoomed out by how much smaller
  // they are than the full-size map, so the whole city stays in view. Each
  // zoom level doubles the scale, hence log2.
  const [mapSize, setMapSize] = useState<number | null>(null);
  const measureMapContainer = useCallback((element: HTMLDivElement | null) => {
    if (element) {
      setMapSize(Math.min(element.clientWidth, element.clientHeight));
    }
  }, []);
  const zoomOffset =
    mapSize === null || mapSize >= FULL_MAP_SIZE_PX
      ? 0
      : Math.log2(mapSize / FULL_MAP_SIZE_PX) - SMALL_MAP_ZOOM_PADDING;

  // states
  const [activeFeature, setActiveFeature] = useState<{
    source: LineSourceId;
    id: number | string;
  }>();
  const [popupInfo, setPopupInfo] = useState<PopupInfo>();
  // A pinned popup was opened by click and ignores hover until dismissed
  const [isPinned, setIsPinned] = useState(false);
  const [cursor, setCursor] = useState<string>();
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Pipeline statuses the user has hidden via the Project Status legend
  const [hiddenPipelineStatuses, setHiddenPipelineStatuses] = useState<
    string[]
  >([]);

  const popDensityCoverageLayerConfig = useMemo(
    () => getPopDensityCoverageLayerConfig(selectedCity),
    [selectedCity],
  );

  // Joins each tract's connectivity scores (built network, planned network,
  // and planned network with critical gaps closed) onto its coverage gap
  // pieces as connectivityBuilt / connectivityPlanned / connectivityGapsClosed
  const coverageSourceData = useMemo(() => {
    // A plain object rather than a Map, since `Map` is the map component here
    const tractsByGeoid = Object.fromEntries(
      connectivityTractsData.map((tract) => [tract.geoid, tract]),
    );
    return {
      ...coverageGapsData,
      features: coverageGapsData.features.map((feature) => {
        const tract = tractsByGeoid[feature.properties.geoid];
        if (!tract) return feature;
        const scores = Object.fromEntries(
          Object.entries({
            connectivityBuilt: tract.built,
            connectivityPlanned: tract.future,
            connectivityGapsClosed: tract.futureWithGapsClosed,
          }).filter(([, score]) => score != null),
        );
        return {
          ...feature,
          properties: { ...feature.properties, ...scores },
        };
      }),
    };
  }, [coverageGapsData, connectivityTractsData]);

  const connectivityLayerConfig = connectivityLayer
    ? connectivityLayerConfigs[connectivityLayer]
    : undefined;

  // boundary layer styles
  // Lightens the basemap outside the city, leaving the city itself clear
  const outsideBoundaryFillStyle: FillLayerSpecification = {
    id: 'outside-city-boundary-fill',
    type: 'fill',
    source: 'outside-city-boundary',
    paint: {
      'fill-color': '#ffffff',
      'fill-opacity': 0.6,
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

  // connectivity layer style; rendered beneath every other coverage layer
  const connectivityFillStyle: FillLayerSpecification = {
    id: 'coverage-gaps-connectivity-fill',
    type: 'fill',
    source: 'coverage-gaps',
    layout: {
      visibility: connectivityLayerConfig ? 'visible' : 'none',
    },
    paint: {
      'fill-color':
        connectivityLayerConfig?.fillColorSpecification ?? COLORS.GRAY_LIGHT,
      'fill-opacity': connectivityLayerConfig?.fillOpacity ?? 0,
    },
  };

  // population density layer style; rendered beneath the coverage layer
  const densityFillStyle: FillLayerSpecification = {
    id: 'coverage-gaps-density-fill',
    type: 'fill',
    source: 'coverage-gaps',
    layout: {
      visibility: densityOn ? 'visible' : 'none',
    },
    paint: {
      'fill-color': popDensityCoverageLayerConfig.fillColorSpecification,
      'fill-opacity': COVERAGE_FILL_OPACITY,
    },
  };

  // completed / pipeline coverage layer styles; each only paints its own
  // cells, so they can be shown together
  const completedCoverageFillStyle: FillLayerSpecification = {
    id: 'coverage-gaps-completed-fill',
    type: 'fill',
    source: 'coverage-gaps',
    filter: completedCoverageLayerConfig.filter,
    layout: {
      visibility: completedCoverageOn ? 'visible' : 'none',
    },
    paint: {
      'fill-color': completedCoverageLayerConfig.fillColorSpecification,
      'fill-opacity': COVERAGE_FILL_OPACITY,
    },
  };
  const pipelineCoverageFillStyle: FillLayerSpecification = {
    id: 'coverage-gaps-pipeline-fill',
    type: 'fill',
    source: 'coverage-gaps',
    filter: pipelineCoverageLayerConfig.filter,
    layout: {
      visibility: pipelineCoverageOn ? 'visible' : 'none',
    },
    paint: {
      'fill-color': pipelineCoverageLayerConfig.fillColorSpecification,
      'fill-opacity': COVERAGE_FILL_OPACITY,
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
      'line-width': 10,
    },
  };

  // hides pipeline features whose status was toggled off in the legend
  const pipelineStatusFilter: FilterSpecification = [
    '!',
    ['in', ['get', 'status'], ['literal', hiddenPipelineStatuses]],
  ];

  // pipeline projects line layer style
  const pipelineLineStyle: LineLayerSpecification = {
    id: 'pipeline-projects-line',
    type: 'line',
    source: 'pipeline-projects',
    filter: pipelineStatusFilter,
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
    filter: pipelineStatusFilter,
    layout: {
      'line-cap': 'round',
      visibility: pipelineOn ? 'visible' : 'none',
    },
    paint: {
      'line-opacity': 0,
      'line-width': 10,
    },
  };

  // gap projects line layer style
  const gapLineStyle: LineLayerSpecification = {
    id: 'gap-projects-line',
    type: 'line',
    source: 'gap-projects',
    layout: {
      'line-cap': 'round',
      visibility: gapOn ? 'visible' : 'none',
    },
    paint: {
      'line-color': gapLineColor,
      'line-opacity': lineOpacitySpecification,
      'line-width': gapLineWidth,
    },
  };

  // invisible gap projects line layer for better hover detection
  const gapLineInvisibleStyle: LineLayerSpecification = {
    id: 'gap-projects-line-invisible',
    type: 'line',
    source: 'gap-projects',
    layout: {
      'line-cap': 'round',
      visibility: gapOn ? 'visible' : 'none',
    },
    paint: {
      'line-opacity': 0,
      'line-width': 12,
    },
  };

  /**
   * Series of functions managing popup behavior. Description of behavior:
   * - Hover:   the tooltip stays for 300ms after the pointer leaves a line. It stays open as long
   *            as the pointer is on the tooltip itself, so the Project link can be clicked now.
   *            It also hides 300ms after the pointer leaves the map.
   * - Click:   clicking a line pins its tooltip. While pinned, hovering other lines
   *            does nothing. Clicking a different line moves the pin there.
   * - Unpin:   click empty map, press Esc, click the close ✕ (only shown on pinned tooltips),
   *            or click the pinned line again. Esc also closes an unpinned hover tooltip.
   * - Pinned:  the pinned line stays thick and the other lines stay faded, the same look as hover.
   * - Cursor:  changes to a pointer over lines.
   * - Touch:   tapping a line pins its tooltip, so phones get tooltips too.
   *
   * Known tradeoffs:
   * -  clicking the line you're already hovering causes the pinned tooltip to stay where the
   *    hover tooltip first appeared rather than moving to the click point.
   * -  If you turn off a layer while one of its tooltips is pinned, the tooltip stays
   *    open until dismissed.
   *
   * TODO: Candidate for logic extraction into a custom hook for managing tooltip state and behavior.
   */
  const cancelHide = useCallback(() => {
    clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = undefined;
  }, []);

  // Close the popup and reset all line feature states
  const clearActiveFeature = useCallback(() => {
    cancelHide();
    LINE_SOURCE_IDS.forEach((source) => {
      mapRef.current?.removeFeatureState({ source });
    });
    setActiveFeature(undefined);
    setPopupInfo(undefined);
    setIsPinned(false);
  }, [cancelHide]);

  // Start the hide countdown, unless one is already running (otherwise
  // continuous mouse movement would keep postponing it)
  const scheduleHide = () => {
    if (isPinned || !activeFeature || hideTimeoutRef.current) return;
    hideTimeoutRef.current = setTimeout(
      clearActiveFeature,
      POPUP_HIDE_DELAY_MS,
    );
  };

  // Highlight a feature, fade all others, and open its popup
  const activateFeature = (feature: MapGeoJSONFeature, lngLat: LngLat) => {
    const source = feature.source as LineSourceId;
    const id = feature.id!;
    if (activeFeature?.source === source && activeFeature.id === id) return;

    if (activeFeature) {
      // Other features are already faded; just swap the active one
      mapRef.current?.setFeatureState(activeFeature, { active: false });
    } else {
      // Fade all features in all sources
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
      gapProjectsGeoJson.features.forEach((_feature, index) => {
        mapRef.current?.setFeatureState(
          { source: 'gap-projects', id: index },
          { hover: true },
        );
      });
    }
    mapRef.current?.setFeatureState({ source, id }, { active: true });
    setActiveFeature({ source, id });

    const isGap = source === 'gap-projects';

    const properties = feature.properties;
    const upgradedLabel = formatMonthYear(
      properties?.upgradeYear,
      properties?.upgradeMonth,
    );
    // fall back to the completion date when the source has no separate install
    // date, except for upgrades, where the completion date is the upgrade date
    const installedLabel =
      formatMonthYear(properties?.installYear, properties?.installMonth) ??
      (upgradedLabel
        ? null
        : formatMonthYear(
            properties?.completionYear,
            properties?.completionMonth,
          )) ??
      'N/A';

    setPopupInfo({
      longitude: lngLat.lng,
      latitude: lngLat.lat,
      name: isGap
        ? feature.properties?.projectName
        : feature.properties?.streetName,
      projectName: feature.properties?.projectName,
      projectUrl: feature.properties?.projectUrl,
      projectNotes: feature.properties?.projectNotes,
      status: feature.properties?.status,
      miles: feature.properties?.laneMiles,
      bikewayClass: feature.properties?.bikewayClass ?? null,
      installedLabel,
      upgradedLabel,
      showStatus: source !== 'completed-projects',
      isGap,
    });
  };

  // hover previews a feature; ignored while a popup is pinned
  const onMouseMove = (event: MapLayerMouseEvent) => {
    if (isPinned) return;
    const feature = event.features?.[0];
    if (feature) {
      cancelHide();
      activateFeature(feature, event.lngLat);
    } else {
      scheduleHide();
    }
  };

  // click pins a feature's popup; clicking the pinned feature again or
  // empty map dismisses it
  const onClick = (event: MapLayerMouseEvent) => {
    const feature = event.features?.[0];
    const isPinnedFeature =
      isPinned &&
      activeFeature?.source === feature?.source &&
      activeFeature?.id === feature?.id;
    if (!feature || isPinnedFeature) {
      clearActiveFeature();
      return;
    }
    cancelHide();
    activateFeature(feature, event.lngLat);
    setIsPinned(true);
  };

  // Escape dismisses any open popup
  const hasPopup = popupInfo !== undefined;
  useEffect(() => {
    if (!hasPopup) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') clearActiveFeature();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasPopup, clearActiveFeature]);

  // Don't fire a pending hide after unmount
  useEffect(() => cancelHide, [cancelHide]);
  /** END OF TOOLTIP LOGIC */

  const projectStatusItems = [
    ...completedProjectsLegend.items,
    ...pipelineProjectsLegend.items,
  ];

  const isProjectStatusActive = ({ key }: LegendItem) =>
    key === 'completed'
      ? completedOn
      : pipelineOn && !hiddenPipelineStatuses.includes(key!);

  const toggleProjectStatus = ({ key }: LegendItem) => {
    if (!key) return;
    if (key === 'completed') {
      onToggleNetworkLayer('completed');
      return;
    }
    if (!pipelineOn) {
      // turning a status on while Pipeline is off shows just that status
      onToggleNetworkLayer('pipeline');
      setHiddenPipelineStatuses(
        pipelineProjectsLegend.items
          .map((item) => item.key!)
          .filter((status) => status !== key),
      );
      return;
    }
    const pipelineStatusKeys = pipelineProjectsLegend.items.map(
      (item) => item.key!,
    );
    const isLastVisibleStatus = pipelineStatusKeys.every(
      (status) => status === key || hiddenPipelineStatuses.includes(status),
    );
    if (isLastVisibleStatus) {
      // hiding the last status turns Pipeline off instead, so the menu toggle
      // stays in sync and turning it back on shows every status again
      onToggleNetworkLayer('pipeline');
      setHiddenPipelineStatuses([]);
      return;
    }
    setHiddenPipelineStatuses((prev) =>
      prev.includes(key)
        ? prev.filter((status) => status !== key)
        : [...prev, key],
    );
  };

  return (
    // small screens: toggles sit above the map and legends below it;
    // md+: both are absolutely positioned over the map
    <div className="relative flex flex-col gap-2 md:block">
      <LayerToggle
        networkLayers={networkLayers}
        onToggleNetworkLayer={onToggleNetworkLayer}
        hasGapData={hasGapData}
        coverageLayers={coverageLayers}
        onToggleCoverageLayer={onToggleCoverageLayer}
        connectivityLayer={connectivityLayer}
        onConnectivityLayerChange={onConnectivityLayerChange}
      />

      <div
        ref={measureMapContainer}
        // phones: most of the screen's height; sm+: square
        className="relative h-[60svh] min-h-80 w-full overflow-hidden rounded-lg sm:h-auto sm:max-h-[50rem] sm:aspect-square"
      >
        {mapSize !== null && (
          <Map
            ref={mapRef}
            initialViewState={{
              longitude: cityMapConfig.INIT_LON,
              latitude: cityMapConfig.INIT_LAT,
              zoom: cityMapConfig.INIT_ZOOM + zoomOffset,
            }}
            maxBounds={cityMapConfig.MAX_BOUNDS}
            minZoom={cityMapConfig.MIN_ZOOM + zoomOffset}
            mapStyle={mapStyle}
            attributionControl={{ compact: true }}
            // a flat, north-up map: two-finger gestures only pan and zoom
            dragRotate={false}
            touchPitch={false}
            maxPitch={0}
            onLoad={(event) => event.target.touchZoomRotate.disableRotation()}
            cursor={cursor}
            onMouseMove={onMouseMove}
            onMouseOut={scheduleHide}
            onClick={onClick}
            onMouseEnter={() => setCursor('pointer')}
            onMouseLeave={() => setCursor(undefined)}
            interactiveLayerIds={[
              'completed-projects-line-invisible',
              'pipeline-projects-line-invisible',
              'gap-projects-line-invisible',
            ]}
            /* 
               Safari Resize Workaround - Absolutely positioned instead of height: 100%,
               because Safari resolves a percentage height before max-h caps it, making the 
               map taller than the container, pushing the initial view below the visible area.
            */
            style={{ position: 'absolute', inset: 0 }}
          >
            <NavigationControl showCompass={false} />

            <Source
              id="outside-city-boundary"
              type="geojson"
              data={outsideBoundaryData}
            >
              <Layer {...outsideBoundaryFillStyle} />
            </Source>

            <Source id="city-boundary" type="geojson" data={boundaryData}>
              <Layer {...boundaryStyle} />
            </Source>

            <Source
              id="coverage-gaps"
              type="geojson"
              data={coverageSourceData}
              buffer={200}
            >
              {/* order matters: connectivity, then density, then coverage */}
              <Layer {...connectivityFillStyle} />
              <Layer {...densityFillStyle} />
              <Layer {...completedCoverageFillStyle} />
              <Layer {...pipelineCoverageFillStyle} />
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
              <Layer {...withGlow(completedLineStyle)} />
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
              <Layer {...withGlow(pipelineLineStyle)} />
              <Layer {...pipelineLineStyle} />
              <Layer {...pipelineLineInvisibleStyle} />
            </Source>

            <Source
              id="gap-projects"
              type="geojson"
              data={gapProjectsGeoJson}
              buffer={200}
              generateId={true}
            >
              <Layer
                {...withGlow(gapLineStyle, {
                  'line-color': gapLineColor,
                  'line-width': 12,
                  'line-blur': 8,
                  'line-opacity': 0.4,
                })}
              />
              <Layer {...gapLineStyle} />
              <Layer {...gapLineInvisibleStyle} />
            </Source>

            {popupInfo && (
              <Popup
                longitude={popupInfo.longitude}
                latitude={popupInfo.latitude}
                offset={4}
                focusAfterOpen={false}
                closeOnClick={false}
                onClose={clearActiveFeature}
              >
                <div
                  className="mx-auto flex w-full flex-col items-start  text-left"
                  onMouseEnter={cancelHide}
                  onMouseLeave={scheduleHide}
                >
                  <span className="mb-3 block w-full pr-5 font-bold">
                    {popupInfo.name}
                  </span>

                  {popupInfo.isGap ? (
                    <div className="flex flex-col gap-2 text-wrap text-left text-sm text-gray-dark">
                      <p>
                        <span className="pr-3 font-medium text-gray">
                          Lane Miles
                        </span>
                        {popupInfo.miles?.toFixed(2)} mi
                      </p>
                      {popupInfo.projectNotes && (
                        <p>{popupInfo.projectNotes}</p>
                      )}
                    </div>
                  ) : (
                    <table className="w-auto border-separate border-spacing-y-1 text-sm">
                      <tbody>
                        <tr>
                          <th className="whitespace-nowrap pr-3 text-left align-top font-medium text-gray">
                            Lane Miles
                          </th>
                          <td className="text-wrap text-left align-top text-gray-dark">
                            {popupInfo.miles?.toFixed(2)} mi
                          </td>
                        </tr>
                        {popupInfo.bikewayClass && (
                          <tr>
                            <th className="whitespace-nowrap pr-3 text-left align-top font-medium text-gray">
                              Type
                            </th>
                            <td className="text-wrap text-left align-top text-gray-dark">
                              {BIKEWAY_CLASS_LABELS[popupInfo.bikewayClass] ??
                                popupInfo.bikewayClass}
                            </td>
                          </tr>
                        )}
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
                        {popupInfo.status === 'complete' && (
                          <tr>
                            <th className="whitespace-nowrap pr-3 text-left align-top font-medium text-gray">
                              Install Date
                            </th>
                            <td className="text-wrap text-left align-top text-gray-dark">
                              {popupInfo.installedLabel}
                            </td>
                          </tr>
                        )}
                        {popupInfo.status === 'complete' &&
                          popupInfo.upgradedLabel && (
                            <tr>
                              <th className="whitespace-nowrap pr-3 text-left align-top font-medium text-gray">
                                Upgrade Date
                              </th>
                              <td className="text-wrap text-left align-top text-gray-dark">
                                {popupInfo.upgradedLabel}
                              </td>
                            </tr>
                          )}
                      </tbody>
                    </table>
                  )}
                </div>
              </Popup>
            )}
          </Map>
        )}
      </div>

      <div className="flex flex-wrap gap-2 md:absolute md:bottom-4 md:left-4 md:z-10 md:flex-col md:flex-nowrap">
        {projectStatusItems.length > 0 && (
          <MapLegend
            title="Project Status"
            items={projectStatusItems}
            isActive={isProjectStatusActive}
            onToggle={toggleProjectStatus}
          />
        )}

        {gapOn && (
          <MapLegend
            title={gapProjectsLegend.title}
            items={gapProjectsLegend.items}
          />
        )}

        {highInjuryNetworkOn && (
          <MapLegend
            title={highInjuryNetworkLegend.title}
            items={highInjuryNetworkLegend.items}
          />
        )}

        {densityOn && (
          <MapLegend
            title={popDensityCoverageLayerConfig.legend.title}
            items={popDensityCoverageLayerConfig.legend.items}
            footerText={popDensityCoverageLayerConfig.legend.footerText}
          />
        )}

        {connectivityLayerConfig && (
          <MapLegend
            title={connectivityLayerConfig.legend.title}
            items={connectivityLayerConfig.legend.items}
            footerText={connectivityLayerConfig.legend.footerText}
          />
        )}
      </div>
    </div>
  );
}

export default ProjectMap;
