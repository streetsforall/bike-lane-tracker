import CoverageMap from './CoverageMap';
import type { Gaps } from '../../@types/gap';
import type { Projects } from '../../@types/project';
import gapData from '../../data/gapsGeo.json';
import networkData from '../../data/networksGeo.json';
import CoverageTable from './CoverageTable';

function BikeNetworkCoverageTab() {
  // Extract list of features
  const gaps = (gapData as Gaps).features;

  // Filter for networks that are considered protected
  const networks = (networkData as Projects).features.filter((feature) => {
    const type = feature.properties?.aaa_t;

    return type === 'CLASS I' || type === 'CLASS IV' || type === 'safe st';
  });

  const networksGeoJson: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: networks,
  };

  return (
    <div className="flex flex-col gap-12">
      <CoverageMap
        networksGeoJson={networksGeoJson}
        gapsGeoJson={gapData as GeoJSON.FeatureCollection}
      />
      <CoverageTable gaps={gaps} />
    </div>
  );
}

export default BikeNetworkCoverageTab;
