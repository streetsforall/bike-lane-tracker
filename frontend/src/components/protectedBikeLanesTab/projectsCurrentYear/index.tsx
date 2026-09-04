import { useState } from 'react';
import ProjectCoverageMap, { type LayerId } from '../ProjectCoverageMap';
import ProjectTableCurrentYear from './ProjectTableCurrentYear';
import CoverageGapsByStatusStats from './CoverageGapsByStatusStats';
import { getProjectLayerConfig } from './projectLayerConfig';
import { getCoverageLayerConfig } from './coverageLayerConfig';
import { STATUS_LABELS, type Project } from '../../../@types/project';
import type { CoverageGaps } from '../../../@types/coverageGap';
import { type City } from '../../../utils/constants';

function CurrentYearProjects({
  projectsMerged,
  coverageGapsData,
  selectedCity,
}: {
  projectsMerged: Project[];
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  const [activeLayer, setActiveLayer] = useState<LayerId>('projects');

  // Filter for projects still in progress or completed in current year
  const projectsCurrentYear = projectsMerged.filter((feature) => {
    const status = STATUS_LABELS[feature.properties?.status];

    return status !== STATUS_LABELS.complete;
  });

  // Draw completed projects first so they're painted below incomplete ones
  const sortedProjects = [...projectsMerged].sort((a, b) => {
    const aComplete = a.properties?.status === 'complete';
    const bComplete = b.properties?.status === 'complete';
    return aComplete === bComplete ? 0 : aComplete ? -1 : 1;
  });

  const projectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: sortedProjects,
  };

  const {
    legend: projectsLegend,
    lineColorSpecification,
    lineWidthSpecification,
  } = getProjectLayerConfig();
  const {
    legend: coverageLegend,
    fillColorSpecification,
    fillOpacitySpecification,
  } = getCoverageLayerConfig();

  return (
    <div className="flex flex-col gap-12">
      <ProjectCoverageMap
        selectedCity={selectedCity}
        activeLayer={activeLayer}
        onActiveLayerChange={setActiveLayer}
        projectsGeoJson={projectsGeoJson} // full list so map can display all projects
        projectsLegend={projectsLegend}
        lineColorSpecification={lineColorSpecification}
        lineWidthSpecification={lineWidthSpecification}
        interactiveFilter={['!=', ['get', 'status'], 'complete']}
        coverageGapsData={coverageGapsData}
        coverageLegend={coverageLegend}
        fillColorSpecification={fillColorSpecification}
        fillOpacitySpecification={fillOpacitySpecification}
      />

      {activeLayer === 'projects' ? (
        <ProjectTableCurrentYear projectsMerged={projectsCurrentYear} />
      ) : (
        <CoverageGapsByStatusStats coverageGapsData={coverageGapsData} />
      )}
    </div>
  );
}

export default CurrentYearProjects;
