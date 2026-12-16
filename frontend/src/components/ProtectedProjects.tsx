import { useState } from 'react';
import ProjectMap from './projectMap';
import PipelineProjectsTable from './PipelineProjectsTable';
import CriticalNetworkGaps from './CriticalNetworkGaps';
import CoverageStatRow from './coverageStatRow';
import NetworkConnectivityRow from './networkConnectivityRow';
import ContentSection from './shared/ContentSection';
import FeedbackPrompt from './shared/FeedbackPrompt';
import { type CityData } from '../@types/project';
import {
  type ConnectivityLayerKey,
  type CoverageLayerKey,
  type NetworkLayerKey,
} from '../@types/map';
import { PIPELINE_STATUSES, type City } from '../utils/constants';

function ProtectedProjects({
  cityData,
  selectedCity,
}: {
  cityData: CityData;
  selectedCity: City;
}) {
  const {
    bikewayData: projects,
    coverageGapsData,
    connectivityData,
    connectivityTractsData,
    boundaryData,
    highInjuryNetworkData,
  } = cityData;

  const gapProjects = projects.features.filter(
    (project) => project.properties.status === 'gap',
  );
  const hasGapData = gapProjects.length > 0;

  // Segments are already merged into projects by the ETL (etl/src/bike_networks/merge.py).
  const completedProjects = projects.features.filter(
    (project) => project.properties.status === 'complete',
  );
  const pipelineProjects = projects.features.filter((project) =>
    PIPELINE_STATUSES.includes(project.properties.status),
  );

  const completedProjectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: completedProjects,
  };
  const pipelineProjectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: pipelineProjects,
  };
  const gapProjectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: gapProjects,
  };

  const [networkLayers, setNetworkLayers] = useState<
    Record<NetworkLayerKey, boolean>
  >({
    completed: true,
    pipeline: true,
    gap: false,
    highInjuryNetwork: false,
  });
  const onToggleNetworkLayer = (key: NetworkLayerKey) =>
    setNetworkLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  const [coverageLayers, setCoverageLayers] = useState<
    Record<CoverageLayerKey, boolean>
  >({
    completed: false,
    pipeline: false,
    density: false,
  });
  const onToggleCoverageLayer = (key: CoverageLayerKey) =>
    setCoverageLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  const [connectivityLayer, setConnectivityLayer] =
    useState<ConnectivityLayerKey | null>(null);

  return (
    <ContentSection title="All Ages Bike Projects Map">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <ProjectMap
            selectedCity={selectedCity}
            networkLayers={networkLayers}
            onToggleNetworkLayer={onToggleNetworkLayer}
            hasGapData={hasGapData}
            coverageLayers={coverageLayers}
            onToggleCoverageLayer={onToggleCoverageLayer}
            connectivityLayer={connectivityLayer}
            onConnectivityLayerChange={setConnectivityLayer}
            completedProjectsGeoJson={completedProjectsGeoJson}
            pipelineProjectsGeoJson={pipelineProjectsGeoJson}
            gapProjectsGeoJson={gapProjectsGeoJson}
            coverageGapsData={coverageGapsData}
            connectivityTractsData={connectivityTractsData}
            boundaryData={boundaryData}
            highInjuryNetworkData={highInjuryNetworkData}
          />
          <p className="text-sm text-gray">
            <FeedbackPrompt />
          </p>
        </div>

        <CoverageStatRow coverageGapsData={coverageGapsData} />

        <NetworkConnectivityRow
          connectivityData={connectivityData}
          hasGapData={hasGapData}
        />

        <PipelineProjectsTable projects={pipelineProjects} />

        {hasGapData && <CriticalNetworkGaps gapProjects={gapProjects} />}
      </div>
    </ContentSection>
  );
}

export default ProtectedProjects;
