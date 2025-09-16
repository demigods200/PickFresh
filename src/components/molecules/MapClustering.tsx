/**
 * Map Clustering Wrapper Component
 * Handles clustering logic and marker rendering
 */

import React, { useCallback, useMemo } from 'react';
import { Marker } from 'react-native-maps';
import { ClusterData, MapRegion, MarkerData } from '../../types/mapTypes';
import { clusterMarkers, filterVisibleMarkers, getZoomLevel, shouldRenderMarkers } from '../../utils/markerClustering';
import ClusterMarker from './ClusterMarker';
import ProductMarker from './ProductMarker';

interface MapClusteringProps {
  markers: MarkerData[];
  region: MapRegion;
  onMarkerPress: (marker: MarkerData) => void;
  onClusterPress: (cluster: ClusterData) => void;
  style?: any;
}

const MapClustering: React.FC<MapClusteringProps> = ({
  markers,
  region,
  onMarkerPress,
  onClusterPress,
  style
}) => {
  // Filter visible markers and create clusters
  const clusters = useMemo(() => {
    const visibleMarkers = filterVisibleMarkers(markers, region);
    const zoomLevel = getZoomLevel(region);
    
    // Check if we should render markers at this zoom level
    if (!shouldRenderMarkers(zoomLevel, visibleMarkers.length)) {
      return [];
    }
    
    return clusterMarkers(visibleMarkers, region);
  }, [markers, region]);

  // Handle cluster press - zoom into cluster area
  const handleClusterPress = useCallback((cluster: ClusterData) => {
    if (cluster.isCluster && cluster.markers.length > 1) {
      // Calculate bounds for the cluster
      const latitudes = cluster.markers.map(m => m.coordinates.latitude);
      const longitudes = cluster.markers.map(m => m.coordinates.longitude);
      
      const minLat = Math.min(...latitudes);
      const maxLat = Math.max(...latitudes);
      const minLon = Math.min(...longitudes);
      const maxLon = Math.max(...longitudes);
      
      // Add some padding
      const padding = 0.01;
      const newRegion = {
        latitude: (minLat + maxLat) / 2,
        longitude: (minLon + maxLon) / 2,
        latitudeDelta: Math.max(maxLat - minLat + padding, 0.01),
        longitudeDelta: Math.max(maxLon - minLon + padding, 0.01),
      };
      
      onClusterPress(cluster);
    }
  }, [onClusterPress]);

  // Handle individual marker press
  const handleMarkerPress = useCallback((marker: MarkerData) => {
    onMarkerPress(marker);
  }, [onMarkerPress]);

  return (
    <>
      {clusters.map((cluster) => (
        <Marker
          key={cluster.id}
          coordinate={{
            latitude: cluster.latitude,
            longitude: cluster.longitude,
          }}
          style={style}
        >
          {cluster.isCluster ? (
            <ClusterMarker
              cluster={cluster}
              onPress={handleClusterPress}
            />
          ) : (
            <ProductMarker
              marker={cluster.markers[0]}
              onPress={handleMarkerPress}
            />
          )}
        </Marker>
      ))}
    </>
  );
};

export default MapClustering;

