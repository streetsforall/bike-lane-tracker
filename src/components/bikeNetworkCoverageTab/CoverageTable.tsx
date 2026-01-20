import type { Gap } from '../../@types/gap';
import type { TableColumn } from '../../@types/table';
import Table from '../Table';

function CoverageTable({ gaps }: { gaps: Gap[] }) {
  // ids must match keys in table data
  const tableColumns: TableColumn[] = [
    {
      id: 'name',
      label: 'Gaps',
    },
    {
      id: 'area',
      label: 'Area',
    },
    {
      id: 'related_projects',
      label: 'Related Projects',
    },
  ];

  const tableData = gaps.map((gap, index) => {
    const { name, area, related_projects } = gap.properties;

    return {
      name: {
        content: `Gap ${index + 1}: ${name}`,
      },
      area: {
        content: `${area} sq mi`,
        sortValue: area,
      },
      related_projects: {
        content: related_projects?.length ? related_projects.join(', ') : '-',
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

export default CoverageTable;
