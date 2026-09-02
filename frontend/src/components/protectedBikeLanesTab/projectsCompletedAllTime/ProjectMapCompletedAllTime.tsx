import type {
  ColorSpecification,
  DataDrivenPropertyValueSpecification,
} from 'maplibre-gl';
import ProjectMap from '../ProjectMap';
import {
  CHART_YEAR_RANGE,
  DEFAULT_YEAR,
  COLORS,
  type City,
} from '../../../utils/constants';
import { type Project } from '../../../@types/project';
import 'maplibre-gl/dist/maplibre-gl.css';

function ProjectMapCompletedAllTime({
  projectsMergedCompleted,
  selectedCity,
}: {
  projectsMergedCompleted: Project[];
  selectedCity: City;
}) {
  const RECENT_START_YEAR = DEFAULT_YEAR - CHART_YEAR_RANGE + 1;

  // Compile legend
  const years = [
    {
      borderColorClass: 'border-green-light',
      label: `${DEFAULT_YEAR - CHART_YEAR_RANGE} and earlier`,
    },
    {
      borderColorClass: 'border-green-dark',
      label: `${RECENT_START_YEAR} to date`,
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
      [
        'all',
        ['!=', ['get', 'completion_year'], null],
        ['>=', ['get', 'completion_year'], RECENT_START_YEAR],
      ],
      COLORS.GREEN_DARK,
      COLORS.GREEN_LIGHT,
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
      showStatus={false}
    />
  );
}

export default ProjectMapCompletedAllTime;
