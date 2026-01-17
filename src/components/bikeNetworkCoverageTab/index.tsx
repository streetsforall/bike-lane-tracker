import CoverageMap from './CoverageMap';
import type { Projects } from '../../@types/project';
import gapData from '../../data/gapsGeo.json';
import networkData from '../../data/networksGeo.json';

function BikeNetworkCoverageTab() {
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
    </div>
  );
}

export default BikeNetworkCoverageTab;
