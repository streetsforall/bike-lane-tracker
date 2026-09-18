import { useState } from 'react';
import ProjectMap from './projectMap';
import PipelineProjectsTable from './pipelineProjectsTable';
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
  const projectsMerged = mergeProjects(projects.features);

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

  const [networkLayers, setNetworkLayers] = useState<
    Record<NetworkLayerKey, boolean>
  >({
    completed: true,
    pipeline: true,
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
          coverageChoice={coverageChoice}
          onCoverageChoiceChange={setCoverageChoice}
          completedProjectsGeoJson={completedProjectsGeoJson}
          pipelineProjectsGeoJson={pipelineProjectsGeoJson}
          coverageGapsData={coverageGapsData}
        />

        <CoverageStats coverageGapsData={coverageGapsData} />

        <PipelineProjectsTable projectsMerged={pipelineProjects} />
      </div>
    </section>
  );
}

export default ProtectedProjects;
