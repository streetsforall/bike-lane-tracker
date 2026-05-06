import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import ProjectMap from '../ProjectMap';
import { COLORS } from '../../../utils/constants';
import { type RawProject } from '../../../@types/rawProject';
import 'maplibre-gl/dist/maplibre-gl.css';

function ProjectMapCompletedAllTime({
  projectsMergedCompleted,
}: {
  projectsMergedCompleted: RawProject[];
}) {
  // Compile legend
  const years = [
    { borderColorClass: 'border-purple-dark', label: '2025' },
    { borderColorClass: 'border-green', label: '2024' },
    { borderColorClass: 'border-blue', label: '2023' },
    { borderColorClass: 'border-orange', label: '2022' },
    { borderColorClass: 'border-gray', label: '2021 or earlier' },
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
      ['==', ['get', 'completion_year'], 2025],
      COLORS.PURPLE_DARK,
      ['==', ['get', 'completion_year'], 2024],
      COLORS.GREEN,
      ['==', ['get', 'completion_year'], 2023],
      COLORS.BLUE,
      ['==', ['get', 'completion_year'], 2022],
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
    />
  );
}

export default ProjectMapCompletedAllTime;
