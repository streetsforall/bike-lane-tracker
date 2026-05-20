import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import ProjectMap from '../ProjectMap';
import { DEFAULT_YEAR, COLORS, type City } from '../../../utils/constants';
import { type Project } from '../../../@types/project';
import 'maplibre-gl/dist/maplibre-gl.css';

function ProjectMapCompletedAllTime({
  projectsMergedCompleted,
  selectedCity,
}: {
  projectsMergedCompleted: Project[];
  selectedCity: City;
}) {
  // Compile legend
  const years = [
    { borderColorClass: 'border-purple-dark', label: `${DEFAULT_YEAR}` },
    { borderColorClass: 'border-green', label: `${DEFAULT_YEAR - 1}` },
    { borderColorClass: 'border-blue', label: `${DEFAULT_YEAR - 2}` },
    { borderColorClass: 'border-orange', label: `${DEFAULT_YEAR - 3}` },
    {
      borderColorClass: 'border-gray',
      label: `${DEFAULT_YEAR - 4} or earlier`,
    },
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
      ['==', ['get', 'completion_year'], DEFAULT_YEAR],
      COLORS.PURPLE_DARK,
      ['==', ['get', 'completion_year'], DEFAULT_YEAR - 1],
      COLORS.GREEN,
      ['==', ['get', 'completion_year'], DEFAULT_YEAR - 2],
      COLORS.BLUE,
      ['==', ['get', 'completion_year'], DEFAULT_YEAR - 3],
      COLORS.ORANGE,
      COLORS.GRAY_9,
    ];

  const projectsGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: projectsMergedCompleted,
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

export default ProjectMapCompletedAllTime;
