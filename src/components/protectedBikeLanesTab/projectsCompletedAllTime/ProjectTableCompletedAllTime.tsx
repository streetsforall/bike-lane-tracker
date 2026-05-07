import { type ProjectTableColumn, type Project } from '../../../@types/project';
import Table from '../../Table';

const DISPLAY_YEAR = Number(import.meta.env.VITE_DISPLAY_YEAR);

function ProjectTableCompletedAllTime({
  projectsMergedCompleted,
}: {
  projectsMergedCompleted: Project[];
}) {
  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'street_name',
      label: 'Street',
    },
    {
      id: 'completion_year',
      label: 'Completion Year',
    },
    {
      id: 'lane_miles',
      label: 'Mileage',
    },
  ];

  // Filter projects for those completed in last 4 years, display year included.
  // This ensures table focuses on recent completions.
  const filteredProjects = projectsMergedCompleted.filter((feature) => {
    const completionYear = feature.properties.completion_year ?? 0;
    return completionYear > DISPLAY_YEAR - 4 && completionYear <= DISPLAY_YEAR;
  });

  const tableData = filteredProjects.map((feature) => {
    const { project_name, street_name, lane_miles, completion_year } =
      feature.properties;

    const displayName = project_name || street_name || 'Unnamed project';

    let backgroundColorClass;
    switch (completion_year) {
      case DISPLAY_YEAR:
        backgroundColorClass = 'bg-purple-dark';
        break;
      case DISPLAY_YEAR - 1:
        backgroundColorClass = 'bg-green';
        break;
      case DISPLAY_YEAR - 2:
        backgroundColorClass = 'bg-blue';
        break;
      case DISPLAY_YEAR - 3:
        backgroundColorClass = 'bg-orange';
        break;
      default:
        backgroundColorClass = 'bg-gray';
        break;
    }

    return {
      project_name: {
        content: displayName,
      },
      completion_year: {
        content: (
          <span
            className={`${backgroundColorClass} px-1 py-0.5 rounded-sm text-white`}
          >
            {completion_year ?? '-'}
          </span>
        ),
        sortValue: completion_year ?? '-',
      },
      street_name: {
        content: street_name ?? '-',
      },
      lane_miles: {
        content: `${lane_miles.toFixed(2)} mi`,
        sortValue: lane_miles,
      },
    };
  });

  return (
    <Table
      columns={tableColumns}
      data={tableData}
      defaultSortField="completion_year"
      defaultSortOrder="desc"
    />
  );
}

export default ProjectTableCompletedAllTime;
