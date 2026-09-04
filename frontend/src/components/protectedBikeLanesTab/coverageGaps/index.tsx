import CoverageGapsMap from './CoverageGapsMap';
import CoverageGapsStats from './CoverageGapsStats';
import type { CoverageGaps } from '../../../@types/coverageGap';
import type { City } from '../../../utils/constants';

function CoverageGapsTab({
  coverageGapsData,
  selectedCity,
}: {
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  return (
    <div className="flex flex-col gap-12">
      <CoverageGapsMap
        coverageGapsData={coverageGapsData}
        selectedCity={selectedCity}
      />
      <CoverageGapsStats coverageGapsData={coverageGapsData} />
    </div>
  );
}

export default CoverageGapsTab;
