import { type Project, type ProjectTableColumn } from '../../@types/project';
import MoreInfoLink from '../shared/MoreInfoLink';
import Table from '../shared/Table';

function CriticalNetworkGaps({ gapProjects }: { gapProjects: Project[] }) {
  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'projectName',
      label: 'Gap',
      className: 'w-3/12',
    },
    {
      id: 'projectNotes',
      label: 'Notes',
      className: 'w-8/12',
    },
    {
      id: 'projectUrl',
      label: 'More Info',
      className: 'w-1/12 [&>span]:justify-center',
      sortable: false,
    },
  ];

  const tableData = gapProjects.map((feature) => {
    const { projectName, projectNotes, projectUrl } = feature.properties;

    return {
      projectName: {
        content: projectName ?? '-',
        sortValue: projectName ?? '-',
      },
      projectNotes: {
        content: projectNotes ?? '-',
      },
      projectUrl: {
        content: projectUrl ? (
          <MoreInfoLink url={projectUrl} projectName={projectName} />
        ) : null,
      },
    };
  });

  return (
    <div>
      <section className="border-t border-gray-light pt-8">
        <h2 className="mb-2 font-bold text-2xl">Critical Network Gaps</h2>
        <p className="mb-4 text-gray-dark">
          Closing gaps in the bike network delivers outsized benefits for the
          city. Connected networks are strongly associated with ridership
          growth, because more people ride when they feel safe on their daily
          routes. Streets For All is advocating for the city to close
          high-priority gaps in crosstown routes, many of which are on
          high-injury corridors and are already densely packed with people
          biking and rolling.
        </p>

        <div className="max-h-126 overflow-y-auto rounded-lg border-2 border-gray-light [&_th]:font-bold">
          <Table
            columns={tableColumns}
            data={tableData}
            defaultSortField="projectName"
            defaultSortOrder="asc"
          />
        </div>
      </section>
    </div>
  );
}

export default CriticalNetworkGaps;
