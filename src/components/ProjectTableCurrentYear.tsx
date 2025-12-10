import { formatDate } from '../utils/formatting';
import { Status } from '../@types/project';
import projectData from '../data/projectsGeo.json';

function ProjecTableCurrentYear() {
  const projects = projectData.features;

  return (
    <table className="w-full">
      <thead>
        <tr>
          <th>Project Name</th>
          <th>Status</th>
          <th>Mileage</th>
          <th>Street</th>
          <th>Start Date</th>
          <th>Completion Date</th>
        </tr>
      </thead>
      <tbody>
        {projects.map((project) => {
          const { name, status, street, miles, start, end } =
            project.properties;

          let backgroundColorClass;
          switch (status) {
            case 'complete':
              backgroundColorClass = 'bg-purple-dark';
              break;
            case 'construction':
              backgroundColorClass = 'bg-green';
              break;
            case 'planning':
              backgroundColorClass = 'bg-blue';
              break;
            case 'stalled':
              backgroundColorClass = 'bg-orange';
              break;
          }

          return (
            <tr>
              <td>{name}</td>
              <td>
                <span
                  className={`${backgroundColorClass} px-1 py-0.5 rounded-sm text-white`}
                >
                  {Status[status as Status]}
                </span>
              </td>
              <td>{miles} mi</td>
              <td>{street}</td>
              <td>{formatDate(start)}</td>
              <td>{end ? formatDate(end) : '-'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default ProjecTableCurrentYear;
