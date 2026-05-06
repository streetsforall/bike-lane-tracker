import {
  type ProjectTableColumn,
  type RawProject,
} from '../../../@types/rawProject';
import Table from '../../Table';

const CURRENT_YEAR = 2025; // TODO: update dynamically or via env variable?

function ProjecTableCompletedAllTime({
  projectsMergedCompleted,
}: {
  projectsMergedCompleted: RawProject[];
}) {
  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'project_name',
      label: 'Project Name',
    },
    {
      id: 'completion_year',
      label: 'Completion Year',
    },
    {
      id: 'lane_miles',
      label: 'Mileage',
    },
    {
      id: 'street_name',
      label: 'Street',
    },
  ];

  const filteredProjects = projectsMergedCompleted.filter(
    (feature) => (feature.properties.completion_year ?? 0) >= CURRENT_YEAR - 4,
  );

  const tableData = filteredProjects.map((feature) => {
    const { project_name, street_name, lane_miles, completion_year } =
      feature.properties;

    const displayName = project_name || street_name || 'Unnamed project';

    return {
      project_name: {
        content: displayName,
      },
      completion_year: {
        content: completion_year ?? '-',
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
      defaultSortField="street_name"
      defaultSortOrder="asc"
    />
  );
}

export default ProjecTableCompletedAllTime;
