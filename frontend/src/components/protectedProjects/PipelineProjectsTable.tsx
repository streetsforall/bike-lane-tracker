import {
  STATUS_LABELS,
  type ProjectTableColumn,
  type Project,
} from '../../@types/project';
import MoreInfoLink from '../shared/MoreInfoLink';
import Table from '../shared/Table';
import { toTitleCase, pluralizeIsOrAreResolver } from '../../utils/formatting';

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
      id: 'project',
      label: 'Project',
      className: 'w-6/12',
    },
    {
      id: 'status',
      label: 'Status',
      className: 'w-2/12',
    },
    {
      id: 'miles',
      label: 'Lane Miles',
      className: 'w-2/12',
    },
    {
      id: 'projectUrl',
      label: 'More Info',
      className: 'w-2/12 [&>span]:justify-center',
      sortable: false,
    },
  ];

  const tableData = projectsMerged.map((feature) => {
    const { status, laneMiles, projectName, streetName, projectUrl } =
      feature.properties;
    const projectLabel =
      projectName ??
      (streetName ? toTitleCase(streetName) : null) ??
      projectUrl ??
      '--';

    return {
      project: {
        content: projectLabel,
        sortValue: projectLabel,
      },
      status: {
        content: renderStatusBadge(status, STATUS_LABELS[status]),
        sortValue: status,
      },
      miles: {
        content: `${laneMiles?.toFixed(2)} mi`,
        sortValue: laneMiles,
      },
      projectUrl: {
        content: projectUrl ? (
          <MoreInfoLink url={projectUrl} projectName={projectLabel} />
        ) : null,
      },
    };
  });

  return (
    <div>
      <section className="border-t border-gray-light pt-8">
        <h2 className="mb-2 font-bold text-2xl">Pipeline Projects</h2>
        <p className="mb-4 leading-7 text-gray-dark">
          Of the <strong>{projectsMerged.length}</strong> projects,{' '}
          <strong>{constructionCount}</strong>{' '}
          {pluralizeIsOrAreResolver(constructionCount)} in{' '}
          {renderStatusBadge('construction', STATUS_LABELS['construction'])},{' '}
          <strong>{planningCount}</strong>{' '}
          {pluralizeIsOrAreResolver(planningCount)} in{' '}
          {renderStatusBadge('planning', STATUS_LABELS['planning'])}, and{' '}
          <strong>{stalledCount}</strong>{' '}
          {pluralizeIsOrAreResolver(stalledCount)} in{' '}
          {renderStatusBadge('stalled', STATUS_LABELS['stalled'])}. Click a
          project's 'More Info' link to view additional project details.
        </p>
        <div className="max-h-126 overflow-y-auto rounded-lg border-2 border-gray-light [&_th]:font-bold">
          <Table
            columns={tableColumns}
            data={tableData}
            defaultSortField="project"
            defaultSortOrder="asc"
          />
        </div>
      </section>
    </div>
  );
}

export default PipelineProjectsTable;
