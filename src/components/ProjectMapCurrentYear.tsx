import Map, {
  Source,
  Layer,
  NavigationControl,
  type LineLayerSpecification,
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import projectData from '../data/projectsGeo.json';

const mapStyle = import.meta.env.VITE_MAP_STYLE;

function ProjectMap() {
  const projectsStyle: LineLayerSpecification = {
    id: 'projects-line',
    type: 'line',
    source: 'projects',
    layout: {
      'line-cap': 'round',
    },
    paint: {
      'line-color': [
        'case',
        ['==', ['get', 'status'], 'complete'],
        '#9c56b8',
        ['==', ['get', 'status'], 'construction'],
        '#34c759',
        ['==', ['get', 'status'], 'planning'],
        '#32ade6',
        ['==', ['get', 'status'], 'stalled'],
        '#f97a43',
        'black',
      ],
      'line-opacity': 1,
      'line-width': 4,
    },
  };

  // Cast as GeoJSON
  const projects = projectData as GeoJSON.FeatureCollection;

  return (
    <div className="relative aspect-square max-h-[640px] w-full overflow-hidden rounded-lg">
      <Map
        initialViewState={{
          longitude: -122.416667,
          latitude: 37.783333,
          zoom: 12,
        }}
        style={{ height: '100%', width: '100%' }}
        mapStyle={mapStyle}
        attributionControl={{ compact: true }}
      >
        <NavigationControl />

        <Source id="projects" type="geojson" data={projects}>
          <Layer {...projectsStyle} />
        </Source>
      </Map>
    </div>
  );
}

export default ProjectMap;
