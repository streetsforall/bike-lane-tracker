import { useState } from 'react';
import ProjectMap from './projectMap';
import PipelineProjectsTable from './pipelineProjectsTable';
import CriticalNetworkGaps from './criticalNetworkGaps';
import CoverageStats from './coverageStats';
import { type Projects } from '../../@types/project';
import { type CoverageGaps } from '../../@types/coverageGap';
import { type CoverageSelection, type NetworkLayerKey } from '../../@types/map';
import { type City } from '../../utils/constants';
import { mergeProjects } from '../../utils/calculations';

function ProtectedProjects({
  projects,
  coverageGapsData,
  selectedCity,
}: {
  projects: Projects;
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  // Gap projects are kept out of mergeProjects: it groups by street name, and
  // gap rows without one all normalize to "UNLABELED", which would collapse
  // distinct gap projects into a single merged feature.
  const gapProjects = projects.features.filter(
    (project) => project.properties.status === 'gap',
  );
  const hasGapData = gapProjects.length > 0;

  const projectsMerged = mergeProjects(
    projects.features.filter((project) => project.properties.status !== 'gap'),
  );

  const completedProjects = projectsMerged.filter(
    (project) => project.properties.status === 'complete',
  );
  const pipelineProjects = projectsMerged.filter(
    (project) => project.properties.status !== 'complete',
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
    <section>
      <h2 className="mb-6 font-bold text-2xl">Protected Bike Lane Projects</h2>

      <div className="flex flex-col gap-12">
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

        <CoverageStats coverageGapsData={coverageGapsData} />

        <PipelineProjectsTable projectsMerged={pipelineProjects} />

        {hasGapData && <CriticalNetworkGaps gapProjects={gapProjects} />}
      </div>
    </section>
  );
}

export default ProtectedProjects;
