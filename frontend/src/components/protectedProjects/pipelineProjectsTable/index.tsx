import {
  STATUS_LABELS,
  type ProjectTableColumn,
  type Project,
} from '../../../@types/project';
import Table from '../../shared/Table';
import { pluralizeIsOrAreResolver } from '../../../utils/formatting';

function PipelineProjectsTable({
  projectsMerged,
}: {
  projectsMerged: Project[];
}) {
  const renderStatusBadge = (
    status: Project['properties']['status'],
    label: string,
  ) => {
    let backgroundColorClass;
    switch (status) {
      case 'construction':
        backgroundColorClass = 'bg-blue';
        break;
      case 'planning':
        backgroundColorClass = 'bg-purple-dark';
        break;
      case 'stalled':
        backgroundColorClass = 'bg-orange';
        break;
    }

    return (
      <span
        className={`${backgroundColorClass} px-1 py-0.5 rounded-sm text-white`}
      >
        {label}
      </span>
    );
  };

  const countByStatus = (status: Project['properties']['status']) =>
    projectsMerged.filter((feature) => feature.properties.status === status)
      .length;

  const constructionCount = countByStatus('construction');
  const planningCount = countByStatus('planning');
  const stalledCount = countByStatus('stalled');

  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'street',
      label: 'Street',
    },
    {
      id: 'status',
      label: 'Status',
    },
    {
      id: 'miles',
      label: 'Lane Miles',
    },
    {
      id: 'project',
      label: 'Project',
    },
  ];

  const tableData = projectsMerged.map((feature) => {
    const { status, streetName, laneMiles, projectName, projectUrl } =
      feature.properties;

    return {
      street: {
        content: streetName,
      },
      status: {
        content: renderStatusBadge(status, STATUS_LABELS[status]),
        sortValue: status,
      },
      miles: {
        content: `${laneMiles?.toFixed(2)} mi`,
        sortValue: laneMiles,
      },
      project: {
        content: projectUrl ? (
          <a
            href={projectUrl}
            target="_blank"
            rel="noreferrer"
            className="text-blue underline"
          >
            {projectName ?? projectUrl}
          </a>
        ) : (
          (projectName ?? '-')
        ),
        sortValue: projectName ?? projectUrl ?? '-',
      },
    };
  });

  return (
    <div>
      <h3 className="mb-2 font-bold text-xl">Pipeline Projects</h3>
      <p className="mb-4 text-gray-dark">
        Of the <strong>{projectsMerged.length}</strong> projects,{' '}
        <strong>{constructionCount}</strong>{' '}
        {pluralizeIsOrAreResolver(constructionCount)} in{' '}
        {renderStatusBadge('construction', STATUS_LABELS['construction'])},{' '}
        <strong>{planningCount}</strong>{' '}
        {pluralizeIsOrAreResolver(planningCount)} in{' '}
        {renderStatusBadge('planning', STATUS_LABELS['planning'])}, and{' '}
        <strong>{stalledCount}</strong> {pluralizeIsOrAreResolver(stalledCount)}{' '}
        in {renderStatusBadge('stalled', STATUS_LABELS['stalled'])}. Click on a
        project name to view more details.
      </p>
      <div className="max-h-126 overflow-y-auto rounded-lg border-2 border-gray-light [&_th]:font-bold">
        <Table
          columns={tableColumns}
          data={tableData}
          defaultSortField="street"
          defaultSortOrder="asc"
        />
      </div>
    </div>
  );
}

export default PipelineProjectsTable;
