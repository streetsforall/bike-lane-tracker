import { useState } from 'react';
import ProjectCoverageMap, { type LayerId } from '../ProjectCoverageMap';
import ProjectTableCompletedAllTime from './ProjectTableCompletedAllTime';
import CoverageGapsStats from './CoverageGapsStats';
import { getProjectLayerConfig } from './projectLayerConfig';
import { getCoverageLayerConfig } from './coverageLayerConfig';
import { STATUS_LABELS, type Project } from '../../../@types/project';
import type { CoverageGaps } from '../../../@types/coverageGap';
import type { City } from '../../../utils/constants';

function ProjectsCompletedAllTime({
  projectsMerged,
  coverageGapsData,
  selectedCity,
}: {
  projectsMerged: Project[];
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  const [activeLayer, setActiveLayer] = useState<LayerId>('projects');

  const projectsMergedCompleted = projectsMerged.filter((feature) => {
    const status = STATUS_LABELS[feature.properties?.status];
    return status === STATUS_LABELS.complete;
  });

  const projectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: projectsMergedCompleted,
  };

  const { legend: projectsLegend, lineColorSpecification } =
    getProjectLayerConfig();
  const { legend: coverageLegend, fillColorSpecification } =
    getCoverageLayerConfig();

  return (
    <div className="flex flex-col gap-12">
      <ProjectCoverageMap
        selectedCity={selectedCity}
        activeLayer={activeLayer}
        onActiveLayerChange={setActiveLayer}
        projectsGeoJson={projectsGeoJson}
        projectsLegend={projectsLegend}
        lineColorSpecification={lineColorSpecification}
        showStatus={false}
        coverageGapsData={coverageGapsData}
        coverageLegend={coverageLegend}
        fillColorSpecification={fillColorSpecification}
      />

      {activeLayer === 'projects' ? (
        <ProjectTableCompletedAllTime
          projectsMergedCompleted={projectsMergedCompleted}
        />
      ) : (
        <CoverageGapsStats coverageGapsData={coverageGapsData} />
      )}
    </div>
  );
}

export default ProjectsCompletedAllTime;
