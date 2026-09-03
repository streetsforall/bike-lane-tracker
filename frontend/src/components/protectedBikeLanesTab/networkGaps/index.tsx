import NetworkGapsMap from './NetworkGapsMap';
import NetworkGapsStats from './NetworkGapsStats';
import type { CoverageGaps } from '../../../@types/coverageGap';
import type { City } from '../../../utils/constants';

function NetworkGaps({
  coverageGapsData,
  selectedCity,
}: {
  coverageGapsData: CoverageGaps;
  selectedCity: City;
}) {
  return (
    <div className="flex flex-col gap-12">
      <NetworkGapsMap
        coverageGapsData={coverageGapsData}
        selectedCity={selectedCity}
      />
      <NetworkGapsStats coverageGapsData={coverageGapsData} />
    </div>
  );
}

export default NetworkGaps;
