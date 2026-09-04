import CoverageGapsByStatusMap from './CoverageGapsByStatusMap';
import CoverageGapsByStatusStats from './CoverageGapsByStatusStats';
import type { CoverageGaps } from '../../../@types/coverageGap';
import type { City } from '../../../utils/constants';

function CoverageGapsByStatusTab({
  coverageGapsData,
  selectedCity,
}: {
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  return (
    <div className="flex flex-col gap-12">
      <CoverageGapsByStatusMap
        coverageGapsData={coverageGapsData}
        selectedCity={selectedCity}
      />
      <CoverageGapsByStatusStats coverageGapsData={coverageGapsData} />
    </div>
  );
}

export default CoverageGapsByStatusTab;
