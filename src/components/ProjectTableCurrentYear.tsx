import { useState } from 'react';
import { Icon } from '@iconify/react';
import { formatDate } from '../utils/formatting';
import {
  Status,
  type Project,
  type ProjectProperties,
  type TableColumn,
} from '../@types/project';
import projectData from '../data/projectsGeo.json';

function ProjecTableCurrentYear() {
  const [tableData, setTableData] = useState(projectData.features as Project[]);
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // ids must match keys in table data
  const columns: TableColumn[] = [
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

  function sort(field: keyof ProjectProperties) {
    // If already sorted field, reverse order; otherwise default to asc
    const order = field === sortField && sortOrder === 'asc' ? 'desc' : 'asc';

    const sorted = [...tableData].sort((a, b) => {
      if (!a['properties'] || !b['properties']) return 0;

      if (
        a['properties'][field] === null ||
        a['properties'][field] === undefined
      ) {
        return 1;
      }

      if (
        b['properties'][field] === null ||
        b['properties'][field] === undefined
      ) {
        return -1;
      }

      if (
        (a['properties'][field] === null && b['properties'][field] === null) ||
        (a['properties'][field] === undefined &&
          b['properties'][field] === undefined)
      ) {
        return 0;
      }

      // If numbers, use simple sort
      if (
        typeof a['properties'][field] === 'number' &&
        typeof b['properties'][field] === 'number'
      ) {
        return (
          (a['properties'][field] - b['properties'][field]) *
          (order === 'asc' ? 1 : -1)
        );
      }

      // Else use compare to ignore capitalization
      return (
        a['properties'][field]
          .toString()
          .localeCompare(b['properties'][field].toString(), 'en') *
        (order === 'asc' ? 1 : -1)
      );
    });

    setTableData(sorted);
    setSortField(field);
    setSortOrder(order);
  }

  return (
    <table className="w-full">
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.id}
              onClick={() => sort(column.id)}
              className="cursor-pointer"
              aria-sort={
                sortField === column.id
                  ? sortOrder === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : undefined
              }
            >
              <span className="flex gap-1 items-center">
                {column.label}

                {sortField === column.id && sortOrder === 'asc' && (
                  <Icon icon="meteor-icons:chevron-up" />
                )}
                {sortField === column.id && sortOrder === 'desc' && (
                  <Icon icon="meteor-icons:chevron-down" />
                )}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tableData.map((project) => {
          const { name, status, street, miles, start, end } =
            project.properties;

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

          return (
            <tr key={project.id}>
              <td>{name}</td>
              <td>
                <span
                  className={`${backgroundColorClass} px-1 py-0.5 rounded-sm text-white`}
                >
                  {Status[status as Status]}
                </span>
              </td>
              <td>{miles} mi</td>
              <td>{street}</td>
              <td>{formatDate(start)}</td>
              <td>{end ? formatDate(end) : '-'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default ProjecTableCurrentYear;
