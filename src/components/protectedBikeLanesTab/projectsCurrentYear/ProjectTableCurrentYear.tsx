import {
  STATUS,
  type Status,
  type RawProject,
  type ProjectTableColumn,
} from '../../../@types/rawProject';
import Table from '../../Table';

function ProjectTableCurrentYear({
  projectsMerged,
}: {
  projectsMerged: RawProject[];
}) {
  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'street',
      label: 'Street',
    },
    {
      id: 'status',
      label: 'Status',
    },
    {
      id: 'miles',
      label: 'Mileage',
    },
    {
      id: 'completion_year',
      label: 'Completion Year',
    },
  ];

  const tableData = projectsMerged.map((feature) => {
    const { status, street_name, lane_miles, completion_year } =
      feature.properties;

    let backgroundColorClass;
    switch (status) {
      case 'complete':
        backgroundColorClass = 'bg-purple-dark';
        break;
      case 'construction':
        backgroundColorClass = 'bg-green';
        break;
      case 'planning':
        backgroundColorClass = 'bg-blue';
        break;
      case 'stalled':
        backgroundColorClass = 'bg-orange';
        break;
    }

    return {
      street: {
        content: street_name,
      },
      status: {
        content: (
          <span
            className={`${backgroundColorClass} px-1 py-0.5 rounded-sm text-white`}
          >
            {STATUS[status as Status]}
          </span>
        ),
        sortValue: status,
      },
      miles: {
        content: `${lane_miles.toFixed(2)} mi`,
        sortValue: lane_miles,
      },
      completion_year: {
        content: completion_year ?? '-',
        sortValue: completion_year ?? '-',
      },
    };
  });

  return (
    <Table
      columns={tableColumns}
      data={tableData}
      defaultSortField="street"
      defaultSortOrder="asc"
    />
  );
}

export default ProjectTableCurrentYear;
