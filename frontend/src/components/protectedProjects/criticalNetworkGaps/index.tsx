import { type Project, type ProjectTableColumn } from '../../../@types/project';
import Table from '../../shared/Table';

function CriticalNetworkGaps({ gapProjects }: { gapProjects: Project[] }) {
  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'projectName',
      label: 'Project Name',
    },
    {
      id: 'projectNotes',
      label: 'Project Notes',
    },
  ];

  const tableData = gapProjects.map((feature) => {
    const { projectName, projectNotes } = feature.properties;

    return {
      projectName: {
        content: projectName ?? '-',
        sortValue: projectName ?? '-',
      },
      projectNotes: {
        content: projectNotes ?? '-',
      },
    };
  });

  return (
    <div>
      <h3 className="mb-2 font-bold text-xl">Critical Network Gaps</h3>
      <p className="mb-4 text-gray-dark">
        Closing gaps in the bike network delivers outsized benefits for the
        city. Connected networks are strongly associated with ridership growth,
        because more people ride when they feel safe on their daily routes.
        Streets For All is advocating for the city to close high-priority gaps
        in crosstown routes, many of which are on high-injury corridors and are
        already densely packed with people biking and rolling.
      </p>

      <div className="max-h-126 overflow-y-auto rounded-lg border-2 border-gray-light [&_th]:font-bold">
        <Table
          columns={tableColumns}
          data={tableData}
          defaultSortField="projectName"
          defaultSortOrder="asc"
        />
      </div>
    </div>
  );
}

export default CriticalNetworkGaps;
