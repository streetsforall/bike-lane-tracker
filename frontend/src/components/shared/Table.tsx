import { useState } from 'react';
import { Icon } from '@iconify/react';
import type { TableColumn, TableRow } from '../../@types/table';

function sortRows(
  rows: TableRow[],
  field: string,
  order: 'asc' | 'desc',
): TableRow[] {
  return [...rows].sort((a, b) => {
    // a null sortValue means "no value" and sorts last
    const getKey = ({ content, sortValue }: TableRow[string]) =>
      sortValue === undefined ? content : sortValue;
    const aKey = getKey(a[field]);
    const bKey = getKey(b[field]);

    if (
      (aKey === null && bKey === null) ||
      (aKey === undefined && bKey === undefined)
    ) {
      return 0;
    }
    if (aKey === null || aKey === undefined) {
      return 1;
    }
    if (bKey === null || bKey === undefined) {
      return -1;
    }

    // If numbers or dates, use simple sort
    if (
      (typeof aKey === 'number' && typeof bKey === 'number') ||
      (aKey instanceof Date && bKey instanceof Date)
    ) {
      return (Number(aKey) - Number(bKey)) * (order === 'asc' ? 1 : -1);
    }

    // Else use compare to ignore capitalization
    return (
      aKey.toString().localeCompare(bKey.toString(), 'en') *
      (order === 'asc' ? 1 : -1)
    );
  });
}

/**
 * A pre-styled table with sorting
 * @param {TableColumn[]} columns The column headers; `id` must match keys in table data to enable sorting; optional `className` is applied to the header cell (e.g. `min-w-48`); set `sortable: false` to disable sorting on that column
 * @param {TableRow[]} data The data rows in the table body, each row with an optional `sortValue` property available when the `content` isn't a simple primitive
 * @param {TableRow} footerData Optional summary row rendered in a sticky footer, independent of sorting; columns omitted from footerData render as empty cells
 * @param {boolean} sortable Whether clicking column headers re-sorts the table; defaults to true
 */
function Table({
  columns,
  data,
  defaultSortField,
  defaultSortOrder = 'asc',
  footerData,
  sortable = true,
}: {
  columns: TableColumn[];
  data: TableRow[];
  defaultSortField?: string;
  defaultSortOrder?: 'asc' | 'desc';
  footerData?: TableRow;
  sortable?: boolean;
}) {
  const [tableData, setTableData] = useState(() =>
    defaultSortField
      ? sortRows(data, defaultSortField, defaultSortOrder)
      : data,
  );
  const [sortField, setSortField] = useState(defaultSortField);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(defaultSortOrder);

  function sort(field: string) {
    // If already sorted field, reverse order; otherwise default to asc
    const order = field === sortField && sortOrder === 'asc' ? 'desc' : 'asc';

    const sorted = sortRows(tableData, field, order);

    setTableData(sorted);
    setSortField(field);
    setSortOrder(order);
  }

  return (
    <table className="text-sm w-full border-separate border-spacing-0">
      <thead>
        <tr>
          {columns.map((column) => {
            const columnSortable = sortable && column.sortable !== false;

            return (
              <th
                key={column.id}
                className={`sticky top-0 z-10 border-b-2 border-r border-gray-light last:border-r-0 bg-white p-2 sm:p-4 font-medium text-gray text-left ${column.className ?? ''}`}
                aria-sort={
                  columnSortable && sortField === column.id
                    ? sortOrder === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : undefined
                }
              >
                {/* column classNames can target this span, e.g. [&>span]:justify-center */}
                <span className="flex gap-1 items-center">
                  {columnSortable ? (
                    // a button so sorting works from the keyboard
                    <button
                      type="button"
                      onClick={() => sort(column.id)}
                      className="flex w-full cursor-pointer items-center gap-1 text-left"
                    >
                      {column.label}

                      {sortField === column.id && (
                        <Icon
                          icon={
                            sortOrder === 'asc'
                              ? 'meteor-icons:chevron-up'
                              : 'meteor-icons:chevron-down'
                          }
                        />
                      )}
                    </button>
                  ) : (
                    column.label
                  )}
                </span>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {tableData.map((row, index) => {
          return (
            <tr key={index}>
              {columns.map((column) => (
                <td
                  key={column.id}
                  className="border-b border-r border-gray-light last:border-r-0 p-2 sm:p-4 text-gray-dark"
                >
                  {row[column.id]['content']}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
      {footerData && (
        <tfoot>
          <tr>
            {columns.map((column) => (
              <td
                key={column.id}
                className="sticky bottom-0 z-10 border-r border-gray-light last:border-r-0 bg-white p-2 sm:p-4 font-bold"
              >
                {footerData[column.id]?.content}
              </td>
            ))}
          </tr>
        </tfoot>
      )}
    </table>
  );
}

export default Table;
