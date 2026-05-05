import ProjectMapCurrentYear from './ProjectMapCurrentYear';
import ProjectTableCurrentYear from './ProjectTableCurrentYear';
import { type RawProject } from '../../../@types/rawProject';

function CurrentYearProjects({
  projectsMerged,
}: {
  projectsMerged: RawProject[];
}) {
  return (
    <div className="flex flex-col gap-12">
      <ProjectMapCurrentYear projectsMerged={projectsMerged} />
      <ProjectTableCurrentYear projectsMerged={projectsMerged} />
    </div>
  );
}

export default CurrentYearProjects;
