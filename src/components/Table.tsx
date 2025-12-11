import { useState } from 'react';
import { Icon } from '@iconify/react';
import type { TableColumn, TableRow } from '../@types/table';
import React from 'react';

function Table({
  columns,
  data,
}: {
  columns: TableColumn[];
  data: TableRow[];
}) {
  const [tableData, setTableData] = useState(data);
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  function sort(field: string) {
    // If already sorted field, reverse order; otherwise default to asc
    const order = field === sortField && sortOrder === 'asc' ? 'desc' : 'asc';

    const sorted = [...tableData].sort((a, b) => {
      if (a[field] === null || a[field] === undefined) {
        return 1;
      }

      if (b[field] === null || b[field] === undefined) {
        return -1;
      }

      if (
        (a[field] === null && b[field] === null) ||
        (a[field] === undefined && b[field] === undefined)
      ) {
        return 0;
      }

      // If numbers, use simple sort
      if (typeof a[field] === 'number' && typeof b[field] === 'number') {
        return (a[field] - b[field]) * (order === 'asc' ? 1 : -1);
      }

      // Else use compare to ignore capitalization
      return (
        a[field].toString().localeCompare(b[field].toString(), 'en') *
        (order === 'asc' ? 1 : -1)
      );
    });

    setTableData(sorted);
    setSortField(field);
    setSortOrder(order);
  }

  return (
    <table className="text-sm w-full">
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.id}
              onClick={() => sort(column.id)}
              className="cursor-pointer border border-t-0 first:border-l-0 last:border-r-0 border-gray-light p-4 font-medium text-gray text-left"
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
        {tableData.map((row: TableRow, index: number) => {
          return (
            <tr key={index}>
              {columns.map((column) => (
                <td className="border first:border-l-0 last:border-r-0 border-gray-light p-4 text-gray-dark">
                  {row[column.id]}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default Table;
