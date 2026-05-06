import ProjectMapCurrentYear from './ProjectMapCurrentYear';
import ProjectTableCurrentYear from './ProjectTableCurrentYear';
import { STATUS, type RawProject } from '../../../@types/rawProject';

// Config
const CURRENT_YEAR = 2025; // TODO: update dynamically or via env variable?

function CurrentYearProjects({
  projectsMerged,
}: {
  projectsMerged: RawProject[];
}) {
  // Filter for projects still in progress or completed in current year
  const projectsCurrentYear = projectsMerged.filter((feature) => {
    const status = STATUS[feature.properties?.status];
    const completionYear = feature.properties?.completion_year ?? 0;

    return status !== STATUS.complete || completionYear >= CURRENT_YEAR;
  });

  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCurrentYear projectsMerged={projectsCurrentYear} />
      <ProjectTableCurrentYear projectsMerged={projectsCurrentYear} />
    </div>
  );
}

export default CurrentYearProjects;
