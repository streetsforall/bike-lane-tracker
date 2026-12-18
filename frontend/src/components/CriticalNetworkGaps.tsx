import { type Project, type ProjectTableColumn } from '../@types/project';
import MoreInfoLink from './shared/MoreInfoLink';
import ContentSection from './shared/ContentSection';
import Table from './shared/Table';
import { formatEmptyCell } from '../utils/formatting';

function CriticalNetworkGaps({ gapProjects }: { gapProjects: Project[] }) {
  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'projectName',
      label: 'Gap',
      className: 'w-3/12 min-w-40',
    },
    {
      id: 'projectNotes',
      label: 'Notes',
      className: 'w-7/12 min-w-80',
    },
    {
      id: 'miles',
      label: 'Lane Miles',
      className: 'w-1/12 whitespace-nowrap',
    },
    {
      id: 'projectUrl',
      label: 'More Info',
      className: 'w-1/12 [&>span]:justify-center',
      sortable: false,
    },
  ];

  const tableData = gapProjects.map((feature) => {
    const { projectName, projectNotes, projectUrl, laneMiles } =
      feature.properties;

    return {
      projectName: {
        content: formatEmptyCell(projectName),
        sortValue: formatEmptyCell(projectName),
      },
      projectNotes: {
        content: formatEmptyCell(projectNotes),
      },
      miles: {
        // gaps that haven't been drawn on the map yet have no length
        content: (
          <span className="whitespace-nowrap">
            {laneMiles == null ? '-' : `${laneMiles.toFixed(2)} mi`}
          </span>
        ),
        sortValue: laneMiles,
      },
      projectUrl: {
        content: projectUrl ? (
          <MoreInfoLink url={projectUrl} projectName={projectName} />
        ) : (
          // centered under the header, like the link icons
          <div className="text-center">{formatEmptyCell(projectUrl)}</div>
        ),
      },
    };
  });

  return (
    <ContentSection
      title="Critical Network Gaps"
      description="Closing gaps in the bike network delivers outsized benefits for bikability. Connected networks are strongly associated with ridership growth, because more people ride when they feel safe on their daily routes. We have highlighted gaps under 2 miles that grow network connectivity the most. Note that these priority gaps should not necessarily preempt neighborhoods that lack any coverage at all (and so have no gaps to close)."
    >
      <div className="max-h-126 overflow-auto rounded-lg border-2 border-gray-light [&_th]:font-bold">
        <Table
          columns={tableColumns}
          data={tableData}
          defaultSortField="projectName"
          defaultSortOrder="asc"
        />
      </div>
    </ContentSection>
  );
}

export default CriticalNetworkGaps;
