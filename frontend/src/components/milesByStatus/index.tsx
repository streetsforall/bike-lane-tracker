import MilesByStatusStackedBar from './MilesByStatusStackedBar';
import ContentSection from '../shared/ContentSection';
import type { Projects } from '../../@types/project';
import { summarizeLaneMilesByStatus } from '../../utils/calculations';

function MilesByStatus({ projects }: { projects: Projects }) {
  const laneMilesByStatus = summarizeLaneMilesByStatus(projects);

  return (
    <ContentSection
      title="Lane Miles by Project Status"
      description="Total lane miles of “All Ages and Abilities” bikeways that exist today, are under construction, are planned, or have stalled, plus the critical gaps Streets For All wants closed."
    >
      <MilesByStatusStackedBar laneMilesByStatus={laneMilesByStatus} />
    </ContentSection>
  );
}

export default MilesByStatus;
