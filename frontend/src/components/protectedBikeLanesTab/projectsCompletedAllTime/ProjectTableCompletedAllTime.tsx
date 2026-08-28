import { type ProjectTableColumn, type Project } from '../../../@types/project';
import { CHART_YEAR_RANGE, DEFAULT_YEAR } from '../../../utils/constants';

import Table from '../../Table';

function ProjectTableCompletedAllTime({
  projectsMergedCompleted,
}: {
  projectsMergedCompleted: Project[];
}) {
  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'year',
      label: 'Year',
    },
    {
      id: 'lane_miles',
      label: 'Lane Miles',
    },
  ];

  // Calculate lane mile totals by year for the last CHART_YEAR_RANGE years
  const laneMilesByYear = projectsMergedCompleted.reduce(
    (yearlyTotals, feature) => {
      const completionYear = feature.properties.completion_year;
      const laneMiles = feature.properties.lane_miles ?? 0;

      // null completion year means incomplete. Ignore completed projects outside of year range
      if (
        typeof completionYear !== 'number' ||
        completionYear <= DEFAULT_YEAR - CHART_YEAR_RANGE ||
        completionYear > DEFAULT_YEAR
      ) {
        return yearlyTotals;
      }

      yearlyTotals.set(
        completionYear,
        (yearlyTotals.get(completionYear) ?? 0) + laneMiles,
      );

      return yearlyTotals;
    },
    new Map<number, number>(),
  );

  // convert totals to array of objects for table data
  const yearlyTotals = Array.from(laneMilesByYear.entries()).map(
    ([year, laneMiles]) => ({ year, laneMiles }),
  );

  // calculate total lane miles for last CHART_YEAR_RANGE years
  const lastYearsLaneMiles = yearlyTotals.reduce(
    (total, row) => total + row.laneMiles,
    0,
  );

  // unpack yearly totals into table data shape, then combine with chart totals row at bottom
  const tableData = [
    ...yearlyTotals.map(({ year, laneMiles }) => ({
      year: {
        content: year,
        sortValue: year,
      },
      lane_miles: {
        content: `${laneMiles.toFixed(2)} mi`,
        sortValue: laneMiles,
      },
    })),
    {
      year: {
        content: `Last ${CHART_YEAR_RANGE} Years`,
        sortValue: Number.NEGATIVE_INFINITY,
      },
      lane_miles: {
        content: `${lastYearsLaneMiles.toFixed(2)} mi`,
        sortValue: Number.NEGATIVE_INFINITY,
      },
    },
  ];

  return (
    <div className="max-h-96 overflow-y-auto rounded-lg border border-gray-light [&_th]:font-bold">
      <Table
        columns={tableColumns}
        data={tableData}
        defaultSortField="year"
        defaultSortOrder="desc"
      />
    </div>
  );
}

export default ProjectTableCompletedAllTime;
