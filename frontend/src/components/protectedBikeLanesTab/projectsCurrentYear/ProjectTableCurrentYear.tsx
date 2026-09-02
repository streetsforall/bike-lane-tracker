import {
  STATUS_LABELS,
  type ProjectTableColumn,
  type Project,
} from '../../../@types/project';
import Table from '../../Table';

function ProjectTableCurrentYear({
  projectsMerged,
}: {
  projectsMerged: Project[];
}) {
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
    const { status, street_name, lane_miles, project_name, project_url } =
      feature.properties;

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

    return {
      street: {
        content: street_name,
      },
      status: {
        content: (
          <span
            className={`${backgroundColorClass} px-1 py-0.5 rounded-sm text-white`}
          >
            {STATUS_LABELS[status]}
          </span>
        ),
        sortValue: status,
      },
      miles: {
        content: `${lane_miles?.toFixed(2)} mi`,
        sortValue: lane_miles,
      },
      project: {
        content: project_url ? (
          <a
            href={project_url}
            target="_blank"
            rel="noreferrer"
            className="text-blue underline"
          >
            {project_name ?? project_url}
          </a>
        ) : (
          (project_name ?? '-')
        ),
        sortValue: project_name ?? project_url ?? '-',
      },
    };
  });

  return (
    <div className="max-h-126 overflow-y-auto rounded-lg border-2 border-gray-light [&_th]:font-bold">
      <Table
        columns={tableColumns}
        data={tableData}
        defaultSortField="street"
        defaultSortOrder="asc"
      />
    </div>
  );
}

export default ProjectTableCurrentYear;
