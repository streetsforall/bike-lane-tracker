import ProjectMapCurrentYear from './ProjectMapCurrentYear';
import ProjectTableCurrentYear from './ProjectTableCurrentYear';
import { STATUS_LABELS, type Project } from '../../../@types/project';
import { type City } from '../../../utils/constants';

function CurrentYearProjects({
  projectsMerged,
  selectedCity,
}: {
  projectsMerged: Project[];
  selectedCity: City;
}) {
  // Filter for projects still in progress or completed in current year
  const projectsCurrentYear = projectsMerged.filter((feature) => {
    const status = STATUS_LABELS[feature.properties?.status];

    return status !== STATUS_LABELS.complete;
  });

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCurrentYear
        projectsMerged={projectsMerged} // pass the full list so map can display all projects
        selectedCity={selectedCity}
      />
      <ProjectTableCurrentYear projectsMerged={projectsCurrentYear} />
    </div>
  );
}

export default CurrentYearProjects;
