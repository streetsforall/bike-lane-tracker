import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import ProjectMap from '../ProjectMap';
import { COLORS } from '../../../utils/constants';
import { type Project } from '../../../@types/project';
import 'maplibre-gl/dist/maplibre-gl.css';

const DISPLAY_YEAR = Number(import.meta.env.VITE_DISPLAY_YEAR);

function ProjectMapCompletedAllTime({
  projectsMergedCompleted,
}: {
  projectsMergedCompleted: Project[];
}) {
  // Compile legend
  const years = [
    { borderColorClass: 'border-purple-dark', label: `${DISPLAY_YEAR}` },
    { borderColorClass: 'border-green', label: `${DISPLAY_YEAR - 1}` },
    { borderColorClass: 'border-blue', label: `${DISPLAY_YEAR - 2}` },
    { borderColorClass: 'border-orange', label: `${DISPLAY_YEAR - 3}` },
    {
      borderColorClass: 'border-gray',
      label: `${DISPLAY_YEAR - 4} or earlier`,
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
      ['==', ['get', 'completion_year'], DISPLAY_YEAR],
      COLORS.PURPLE_DARK,
      ['==', ['get', 'completion_year'], DISPLAY_YEAR - 1],
      COLORS.GREEN,
      ['==', ['get', 'completion_year'], DISPLAY_YEAR - 2],
      COLORS.BLUE,
      ['==', ['get', 'completion_year'], DISPLAY_YEAR - 3],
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
