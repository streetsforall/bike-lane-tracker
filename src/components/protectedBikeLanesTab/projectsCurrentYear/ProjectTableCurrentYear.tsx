import {
  Status,
  type Project,
  type ProjectTableColumn,
} from '../../../@types/project';
import Table from '../../Table';
import { formatDate } from '../../../utils/formatting';

function ProjecTableCurrentYear({ projects }: { projects: Project[] }) {
  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'name',
      label: 'Project Name',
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
      id: 'street',
      label: 'Street',
    },
    {
      id: 'start',
      label: 'Start Date',
    },
    {
      id: 'end',
      label: 'Completion Date',
    },
  ];

  const tableData = projects.map((feature) => {
    const { name, status, street, miles, start, end } = feature.properties;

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
      name: {
        content: name,
      },
      status: {
        content: (
          <span
            className={`${backgroundColorClass} px-1 py-0.5 rounded-sm text-white`}
          >
            {Status[status as Status]}
          </span>
        ),
        sortValue: status,
      },
      street: {
        content: street,
      },
      miles: {
        content: `${miles} mi`,
        sortValue: miles,
      },
      start: {
        content: formatDate(start),
        sortValue: start,
      },
      end: {
        content: end ? formatDate(end) : '-',
        sortValue: end,
      },
    };
  });

  return (
    <Table
      columns={tableColumns}
      data={tableData}
      defaultSortField="name"
      defaultSortOrder="asc"
    />
  );
}

export default ProjecTableCurrentYear;
