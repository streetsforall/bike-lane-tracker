import { Status, type ProjectTableColumn } from '../@types/project';
import projectData from '../data/projectsGeo.json';
import Table from './Table';
import { formatDate } from '../utils/formatting';

function ProjecTableCurrentYear() {
  // ids must match keys in table data
  const columns: ProjectTableColumn[] = [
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

  const tableData = projectData.features.map((feature) => {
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
      name,
      status: (
        <span
          className={`${backgroundColorClass} px-1 py-0.5 rounded-sm text-white`}
        >
          {Status[status as Status]}
        </span>
      ),
      street,
      miles: `${miles} mi`,
      start: formatDate(start),
      end: end ? formatDate(end) : '-',
    };
  });

  return <Table columns={columns} data={tableData} />;
}

export default ProjecTableCurrentYear;
