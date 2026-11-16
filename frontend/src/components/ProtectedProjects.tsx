import { useState } from 'react';
import ProjectMap from './projectMap';
import PipelineProjectsTable from './PipelineProjectsTable';
import CriticalNetworkGaps from './CriticalNetworkGaps';
import CoverageStatRow from './coverageStatRow';
import NetworkConnectivityRow from './networkConnectivityRow';
import ContentSection from './shared/ContentSection';
import { type Projects } from '../@types/project';
import { type CoverageGaps } from '../@types/coverageGap';
import { type CoverageSelection, type NetworkLayerKey } from '../@types/map';
import { CITY_MAP, PIPELINE_STATUSES, type City } from '../utils/constants';

function ProtectedProjects({
  projects,
  coverageGapsData,
  selectedCity,
}: {
  projects: Projects;
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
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

  const [coverageChoice, setCoverageChoice] = useState<CoverageSelection>(null);

  return (
    <ContentSection title="Protected Bike Lane Projects">
      <div className="flex flex-col gap-8">
        <ProjectMap
          selectedCity={selectedCity}
          networkLayers={networkLayers}
          onToggleNetworkLayer={onToggleNetworkLayer}
          hasGapData={hasGapData}
          coverageChoice={coverageChoice}
          onCoverageChoiceChange={setCoverageChoice}
          completedProjectsGeoJson={completedProjectsGeoJson}
          pipelineProjectsGeoJson={pipelineProjectsGeoJson}
          gapProjectsGeoJson={gapProjectsGeoJson}
          coverageGapsData={coverageGapsData}
        />

        <CoverageStatRow coverageGapsData={coverageGapsData} />

        <NetworkConnectivityRow
          connectivityData={CITY_MAP[selectedCity].connectivityData}
          hasGapData={hasGapData}
        />

        <PipelineProjectsTable projects={pipelineProjects} />

        {hasGapData && <CriticalNetworkGaps gapProjects={gapProjects} />}
      </div>
    </ContentSection>
  );
}

export default ProtectedProjects;
