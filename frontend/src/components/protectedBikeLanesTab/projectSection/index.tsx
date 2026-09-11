import { useState } from 'react';
import ProjectMap from './map/ProjectMap';
import ProjectTable from './ProjectTable';
import CoverageStats from './CoverageStats';
import { type Projects } from '../../../@types/project';
import { type CoverageGaps } from '../../../@types/coverageGap';
import { type CoverageChoice } from '../../../@types/map';
import { type City } from '../../../utils/constants';
import { mergeProjects } from '../../../utils/calculations';

function ProjectSection({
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

  const [completedOn, setCompletedOn] = useState(true);
  const [pipelineOn, setPipelineOn] = useState(true);
  const [coverageOn, setCoverageOn] = useState(false);
  const [coverageChoice, setCoverageChoice] =
    useState<CoverageChoice>('completed');
  const [highInjuryNetworkOn, setHighInjuryNetworkOn] = useState(false);

  return (
    <section>
      <h2 className="mb-6 font-bold text-2xl">Protected Bike Lane Projects</h2>

      <div className="flex flex-col gap-12">
        <ProjectMap
          selectedCity={selectedCity}
          completedOn={completedOn}
          pipelineOn={pipelineOn}
          coverageOn={coverageOn}
          coverageChoice={coverageChoice}
          highInjuryNetworkOn={highInjuryNetworkOn}
          onToggleCompleted={() => setCompletedOn((value) => !value)}
          onTogglePipeline={() => setPipelineOn((value) => !value)}
          onToggleCoverage={() => setCoverageOn((value) => !value)}
          onCoverageChoiceChange={setCoverageChoice}
          onToggleHighInjuryNetwork={() =>
            setHighInjuryNetworkOn((value) => !value)
          }
          completedProjectsGeoJson={completedProjectsGeoJson}
          pipelineProjectsGeoJson={pipelineProjectsGeoJson}
          coverageGapsData={coverageGapsData}
        />

        <CoverageStats coverageGapsData={coverageGapsData} />

        <ProjectTable projectsMerged={pipelineProjects} />
      </div>
    </section>
  );
}

export default ProjectSection;
