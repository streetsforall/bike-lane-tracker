import { type Project, type ProjectTableColumn } from '../../../@types/project';
import Table from '../../Table';
import { formatDate } from '../../../utils/formatting';

function ProjecTableCompletedAllTime({ projects }: { projects: Project[] }) {
  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'name',
      label: 'Project Name',
    },
    {
      id: 'years',
      label: 'Year(s)',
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
    const { name, street, miles, start, end } = feature.properties;

    // Convert start and end to years
    const startDate = new Date(`${start}-08:00`);
    const startYear = startDate.getFullYear();
    // Use current date if for some reason end is undefined
    const endDate = end ? new Date(`${end}-08:00`) : new Date();
    const endYear = endDate.getFullYear();

    // Compile array of "active" years
    const years = [];
    for (let i = endYear; i >= startYear; i--) {
      years.push(i);
    }

    // Create styled element for each year
    const yearListItems = years.map((year) => {
      let backgroundColorClass;
      switch (year) {
        case 2025:
          backgroundColorClass = 'bg-purple-dark';
          break;
        case 2024:
          backgroundColorClass = 'bg-green';
          break;
        case 2023:
          backgroundColorClass = 'bg-blue';
          break;
        case 2022:
          backgroundColorClass = 'bg-orange';
          break;
      }

      return (
        <li key={year}>
          <span
            className={`${backgroundColorClass} px-1 py-0.5 rounded-sm text-white`}
          >
            {year}
          </span>
        </li>
      );
    });

    return {
      name: {
        content: name,
      },
      years: {
        content: <ul className="flex flex-wrap gap-0.5">{yearListItems}</ul>,
        // TODO: Better sort?
        sortValue: years.join('-'),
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

export default ProjecTableCompletedAllTime;
