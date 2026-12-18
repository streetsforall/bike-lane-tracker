import {
  BIKEWAY_CLASS_SHORT_LABELS,
  STATUS_LABELS,
  type ProjectTableColumn,
  type Project,
} from '../@types/project';
import MoreInfoLink from './shared/MoreInfoLink';
import ContentSection from './shared/ContentSection';
import Table from './shared/Table';
import {
  formatEmptyCell,
  toTitleCase,
  pluralizeIsOrAreResolver,
} from '../utils/formatting';

function PipelineProjectsTable({ projects }: { projects: Project[] }) {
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
    projects.filter((feature) => feature.properties.status === status).length;

  const constructionCount = countByStatus('construction');
  const planningCount = countByStatus('planning');
  const stalledCount = countByStatus('stalled');

  // ids must match keys in table data
  const tableColumns: ProjectTableColumn[] = [
    {
      id: 'project',
      label: 'Project',
      className: 'min-w-48',
    },
    {
      id: 'status',
      label: 'Status',
    },
    {
      id: 'bikewayClass',
      label: 'Class',
    },
    {
      id: 'miles',
      label: 'Lane Miles',
    },
    {
      id: 'projectUrl',
      label: 'More Info',
      className: '[&>span]:justify-center',
      sortable: false,
    },
  ];

  const tableData = projects.map((feature) => {
    const {
      status,
      laneMiles,
      projectName,
      streetName,
      projectUrl,
      bikewayClass,
      completionType,
    } = feature.properties;
    const projectLabel =
      projectName ??
      (streetName ? toTitleCase(streetName) : null) ??
      projectUrl;
    const classLabel = bikewayClass
      ? (BIKEWAY_CLASS_SHORT_LABELS[bikewayClass] ?? bikewayClass)
      : null;

    return {
      project: {
        content: (
          <>
            {formatEmptyCell(projectLabel)}
            {completionType === 'upgrade' && (
              // upgrades an existing lane rather than adding a new one
              <span className="ml-2 inline-block rounded-sm border border-blue px-1 text-xs whitespace-nowrap text-blue">
                Upgrade
              </span>
            )}
          </>
        ),
        sortValue: formatEmptyCell(projectLabel),
      },
      status: {
        content: renderStatusBadge(status, STATUS_LABELS[status]),
        sortValue: status,
      },
      bikewayClass: {
        content: (
          <span className="whitespace-nowrap">
            {formatEmptyCell(classLabel)}
          </span>
        ),
        sortValue: formatEmptyCell(classLabel),
      },
      miles: {
        content: (
          <span className="whitespace-nowrap">{laneMiles?.toFixed(2)} mi</span>
        ),
        sortValue: laneMiles,
      },
      projectUrl: {
        content: projectUrl ? (
          <MoreInfoLink url={projectUrl} projectName={projectLabel} />
        ) : (
          // centered under the header, like the link icons
          <div className="text-center">{formatEmptyCell(projectUrl)}</div>
        ),
      },
    };
  });

  return (
    <ContentSection
      title="Pipeline Projects"
      description={
        <>
          Of the <strong>{projects.length}</strong> projects,{' '}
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
        </>
      }
      descriptionClassName="leading-7" // room for the inline status badges
    >
      <div className="max-h-126 overflow-auto rounded-lg border-2 border-gray-light [&_th]:font-bold">
        <Table
          columns={tableColumns}
          data={tableData}
          defaultSortField="project"
          defaultSortOrder="asc"
        />
      </div>
    </ContentSection>
  );
}

export default PipelineProjectsTable;
