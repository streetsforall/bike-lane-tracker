import type { Projects } from '../../@types/project';
import type { CoverageGaps } from '../../@types/coverageGap';
import type { City } from '../../utils/constants';
import ProjectSection from './projectSection';
import MilesCompletedSingleCity from './milesCompletedSingleCity';

function ProtectedBikeLanesTab({
  projects,
  coverageGapsData,
  selectedCity,
}: {
  projects: Projects;
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  return (
    <div className="flex flex-col gap-20">
      <ProjectSection
        projects={projects}
        coverageGapsData={coverageGapsData}
        selectedCity={selectedCity}
      />

      <MilesCompletedSingleCity projects={projects} />
    </div>
  );
}

export default ProtectedBikeLanesTab;
