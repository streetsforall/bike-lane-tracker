import CoverageByStatusMap from './CoverageByStatusMap';
import CoverageByStatusStats from './CoverageByStatusStats';
import type { CoverageGaps } from '../../../@types/coverageGap';
import type { City } from '../../../utils/constants';

function CoverageByStatus({
  coverageGapsData,
  selectedCity,
}: {
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  return (
    <div className="flex flex-col gap-12">
      <CoverageByStatusMap
        coverageGapsData={coverageGapsData}
        selectedCity={selectedCity}
      />
      <CoverageByStatusStats coverageGapsData={coverageGapsData} />
    </div>
  );
}

export default CoverageByStatus;
