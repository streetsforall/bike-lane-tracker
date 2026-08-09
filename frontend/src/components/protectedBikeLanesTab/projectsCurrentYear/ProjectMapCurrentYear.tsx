import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import ProjectMap from '../ProjectMap';
import { COLORS, type City } from '../../../utils/constants';
import { type Project } from '../../../@types/project';
import 'maplibre-gl/dist/maplibre-gl.css';

function ProjectMapCurrentYear({
  projectsMerged,
  selectedCity,
}: {
  projectsMerged: Project[];
  selectedCity: City;
}) {
  // Compile legend
  const statuses = [
    { borderColorClass: 'border-blue', label: 'Construction' },
    { borderColorClass: 'border-purple-dark', label: 'Planning' },
    { borderColorClass: 'border-orange', label: 'Stalled' },
    { borderColorClass: 'border-green-light', label: 'Completed' },
  ];

  const legendItems = statuses.map((status) => ({
    symbol: (
      <div
        className={`border-2 ${status.borderColorClass} rounded-full h-0 w-6`}
      />
    ),
    label: status.label,
  }));

  const legend = {
    title: `Project Status`,
    items: legendItems,
  };

  // Map layer style
  const lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      ['==', ['get', 'status'], 'construction'],
      COLORS.BLUE,
      ['==', ['get', 'status'], 'planning'],
      COLORS.PURPLE_DARK,
      ['==', ['get', 'status'], 'stalled'],
      COLORS.ORANGE,
      ['==', ['get', 'status'], 'complete'],
      COLORS.GREEN_LIGHT,
      COLORS.GRAY, // default color
    ];

  const lineWidthSpecification: DataDrivenPropertyValueSpecification<number> = [
    'case',
    ['boolean', ['feature-state', 'active'], false],
    6,
    ['==', ['get', 'status'], 'complete'],
    1.5,
    3,
  ];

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

  return (
    <ProjectMap
      geoJson={projectsGeoJson}
      legend={legend}
      lineColorSpecification={lineColorSpecification}
      lineWidthSpecification={lineWidthSpecification}
      selectedCity={selectedCity}
      interactiveFilter={['!=', ['get', 'status'], 'complete']}
    />
  );
}

export default ProjectMapCurrentYear;
