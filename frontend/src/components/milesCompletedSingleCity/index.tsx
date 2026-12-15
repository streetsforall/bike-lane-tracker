import MilesCompletedSingleBarChart from './MilesCompletedSingleBarChart';
import ContentSection from '../shared/ContentSection';
import type { /* LaneMilesByYear, */ Projects } from '../../@types/project';
import { summarizeCompletedLaneMilesByYear } from '../../utils/calculations';
// import { DEFAULT_YEAR } from '../../utils/constants';

function MilesCompletedSingleCity({ projects }: { projects: Projects }) {
  const cityMilesByYear = summarizeCompletedLaneMilesByYear(projects);

  return (
    <ContentSection
      title="Lane Miles Completed Per Year"
      description="Yearly totals of completed protected bike lanes and “All Ages and Abilities” infrastructure, as tracked by city data sources. “Upgraded” lane miles are existing lanes the city updated after their original install, such as a painted lane rebuilt with physical protection."
    >
      <div className="h-full">
        <MilesCompletedSingleBarChart completedMilesByYear={cityMilesByYear} />
      </div>
    </ContentSection>
  );
}

export default MilesCompletedSingleCity;
