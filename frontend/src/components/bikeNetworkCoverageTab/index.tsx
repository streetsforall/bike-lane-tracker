import CoverageMap from './CoverageMap';
import type { Gaps } from '../../@types/gap';
import type { Projects } from '../../@types/project';
import gapData from '../../data/gapsGeo.json';
import networkData from '../../data/networksGeo.json';
import CoverageTable from './CoverageTable';
import type { City } from '../../utils/constants';

function BikeNetworkCoverageTab({ selectedCity }: { selectedCity: City }) {
  // Extract list of features
  const gaps = (gapData as Gaps).features;

  // Filter for networks that are considered protected
  const networks = (networkData as unknown as Projects).features.filter(
    (feature) => {
      const type = (feature.properties as { bikewayClass?: string } | null)
        ?.bikewayClass;

      return type === 'I' || type === 'IV' || type === 'SAFE STREET';
    },
  );

  const networksGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: networks,
  };

  return (
    <div className="flex flex-col gap-12">
      <CoverageMap
        networksGeoJson={networksGeoJson}
        gapsGeoJson={gapData as GeoJSON.FeatureCollection}
        selectedCity={selectedCity}
      />
      <CoverageTable gaps={gaps} />
    </div>
  );
}

export default BikeNetworkCoverageTab;
