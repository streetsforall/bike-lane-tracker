import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import ProjectMap from './ProjectMap';
import { getPropertyFromCss } from '../utils/styling';
import { type Project } from '../@types/project';
import 'maplibre-gl/dist/maplibre-gl.css';

// Config
const PURPLE_DARK = getPropertyFromCss('--color-purple-dark');
const GREEN = getPropertyFromCss('--color-green');
const BLUE = getPropertyFromCss('--color-blue');
const ORANGE = getPropertyFromCss('--color-orange');

function ProjectMapCurrentYear({ projects }: { projects: Project[] }) {
  // Compile legend
  const statuses = [
    { borderColorClass: 'border-purple-dark', label: 'Completed Project' },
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
    title: '2025 Projects: Status',
    items: legendItems,
  };

  // Map layer style
  const lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      ['==', ['get', 'status'], 'complete'],
      PURPLE_DARK,
      ['==', ['get', 'status'], 'construction'],
      GREEN,
      ['==', ['get', 'status'], 'planning'],
      BLUE,
      ['==', ['get', 'status'], 'stalled'],
      ORANGE,
      'black',
    ];

  const projectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: projects,
  };

  return (
    <ProjectMap
      geoJson={projectsGeoJson}
      legend={legend}
      lineColorSpecification={lineColorSpecification}
    />
  );
}

export default ProjectMapCurrentYear;
