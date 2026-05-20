import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import ProjectMap from '../ProjectMap';
import { COLORS, DEFAULT_YEAR, type City } from '../../../utils/constants';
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
    { borderColorClass: 'border-purple-dark', label: 'Completed' },
    { borderColorClass: 'border-green', label: 'Under Construction' },
    { borderColorClass: 'border-blue', label: 'In Planning' },
    { borderColorClass: 'border-orange', label: 'Stalled' },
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
    title: `${DEFAULT_YEAR} Projects: Status`,
    items: legendItems,
  };

  // Map layer style
  const lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      ['==', ['get', 'status'], 'complete'],
      COLORS.PURPLE_DARK,
      ['==', ['get', 'status'], 'construction'],
      COLORS.GREEN,
      ['==', ['get', 'status'], 'planning'],
      COLORS.BLUE,
      ['==', ['get', 'status'], 'stalled'],
      COLORS.ORANGE,
      COLORS.GRAY,
    ];

  const projectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: projectsMerged,
  };

  return (
    <ProjectMap
      geoJson={projectsGeoJson}
      legend={legend}
      lineColorSpecification={lineColorSpecification}
      selectedCity={selectedCity}
    />
  );
}

export default ProjectMapCurrentYear;
