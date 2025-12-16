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

function ProjectMapCompletedAllTime({ projects }: { projects: Project[] }) {
  // Compile legend
  const years = [
    { borderColorClass: 'border-purple-dark', label: '2025' },
    { borderColorClass: 'border-green', label: '2024' },
    { borderColorClass: 'border-blue', label: '2023' },
    { borderColorClass: 'border-orange', label: '2022' },
  ];

  const legendItems = years.map((year) => ({
    symbol: (
      <div
        className={`border-2 ${year.borderColorClass} rounded-full h-0 w-6`}
      />
    ),
    label: year.label,
  }));

  const legend = {
    title: 'Year Completed',
    items: legendItems,
  };

  // Map layer style
  const lineColorSpecification: DataDrivenPropertyValueSpecification<ColorSpecification> =
    [
      'case',
      ['==', ['get', 'endYear'], 2025],
      PURPLE_DARK,
      ['==', ['get', 'endYear'], 2024],
      GREEN,
      ['==', ['get', 'endYear'], 2023],
      BLUE,
      ['==', ['get', 'endYear'], 2022],
      ORANGE,
      'black',
    ];

  // Add end year to each project (for styling)
  const projectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: projects.map((project) => {
      const endDate =
        project.properties.end && new Date(project.properties.end);
      const endYear = endDate && endDate.getFullYear();

      return {
        ...project,
        properties: {
          ...project.properties,
          endYear,
        },
      };
    }),
  };

  return (
    <ProjectMap
      geoJson={projectsGeoJson}
      legend={legend}
      lineColorSpecification={lineColorSpecification}
    />
  );
}

export default ProjectMapCompletedAllTime;
