// import { Icon } from '@iconify/react';
import MilesCompletedSingleBarChart from './MilesCompletedSingleBarChart';
import ContentSection from '../shared/ContentSection';
import type { /* LaneMilesByYear, */ Projects } from '../../@types/project';
import { summarizeCompletedLaneMilesByYear } from '../../utils/calculations';
// import { DEFAULT_YEAR } from '../../utils/constants';

// Prorated-miles note is hidden for now; uncomment this, the Icon import,
// the LaneMilesByYear and DEFAULT_YEAR imports, `proratedMiles` below, and the JSX note to restore it.
// // TODO: Currently Displaying prorated miles because completion month data currently unreliable
// function getPrevYearProratedMiles(milesByYear: LaneMilesByYear[]) {
//   const currentYear = new Date().getFullYear();
//   const currentMonth = new Date().getMonth() + 1;
//
//   // Only show prorated miles if we are in the same year as DEFAULT_YEAR to ensure prorated monthly display is relevant.
//   // Example: If we are in 02/2026 but still showing 2025 as DEFAULT_YEAR, there is no need to show prorated miles.
//   if (currentYear !== DEFAULT_YEAR) {
//     return null;
//   } else {
//     const prevYearData = milesByYear.find(
//       (data) => data.completionYear === DEFAULT_YEAR - 1,
//     );
//
//     return prevYearData ? (prevYearData.laneMiles / 12) * currentMonth : null;
//   }
// }

function MilesCompletedSingleCity({ projects }: { projects: Projects }) {
  const cityMilesByYear = summarizeCompletedLaneMilesByYear(projects);

  // const proratedMiles = getPrevYearProratedMiles(cityMilesByYear);

  return (
    <ContentSection
      title="Miles Completed Per Year"
      description="Yearly totals of completed protected bike lanes and “All Ages and Abilities” infrastructure, as tracked by city data sources. “Upgraded” miles are existing lanes the city updated after their original install, such as a painted lane rebuilt with physical protection."
    >
      <div className="h-full">
        <MilesCompletedSingleBarChart completedMilesByYear={cityMilesByYear} />
      </div>

      {/* {proratedMiles !== null && (
        <div className="flex items-center bg-gray-blue-light p-4 rounded-lg mt-4">
          <Icon
            icon="material-symbols:info-outline"
            className="mr-3 text-2xl sm:mr-1 sm:text-xl"
          />
          <span>
            At this time last year, {proratedMiles?.toFixed(1)} miles of
            safe bike routes had been completed.
          </span>
        </div>
      )} */}
    </ContentSection>
  );
}

export default MilesCompletedSingleCity;
