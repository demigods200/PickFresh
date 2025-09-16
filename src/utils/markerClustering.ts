/**
 * Manual Marker Clustering Utility
 * Implements clustering without external dependencies
 */

export interface MarkerData {
  id: number;
  image: string;
  name: string;
  seller: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  details: any;
}

export interface ClusterData {
  id: string;
  latitude: number;
  longitude: number;
  count: number;
  markers: MarkerData[];
  isCluster: boolean;
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Calculate cluster radius based on zoom level
 */
export const getClusterRadius = (zoomLevel: number): number => {
  // Adjust cluster radius based on zoom level
  // Higher zoom = smaller radius (more clusters)
  // Lower zoom = larger radius (fewer clusters)
  if (zoomLevel > 15) return 0.01; // Very close zoom - no clustering
  if (zoomLevel > 12) return 0.02; // Close zoom - small clusters
  if (zoomLevel > 9) return 0.05;  // Medium zoom - medium clusters
  if (zoomLevel > 6) return 0.1;   // Far zoom - large clusters
  return 0.2; // Very far zoom - very large clusters
};

/**
 * Convert map region to approximate zoom level
 */
export const getZoomLevel = (region: MapRegion): number => {
  const angle = region.longitudeDelta;
  return Math.round(Math.log(360 / angle) / Math.LN2);
};

/**
 * Group markers into clusters based on distance
 */
export const clusterMarkers = (
  markers: MarkerData[],
  region: MapRegion,
  minClusterSize: number = 2
): ClusterData[] => {
  if (markers.length === 0) return [];

  const zoomLevel = getZoomLevel(region);
  const clusterRadius = getClusterRadius(zoomLevel);
  
  // If zoom level is very high, don't cluster
  if (zoomLevel > 15) {
    return markers.map(marker => ({
      id: `marker-${marker.id}`,
      latitude: marker.coordinates.latitude,
      longitude: marker.coordinates.longitude,
      count: 1,
      markers: [marker],
      isCluster: false
    }));
  }

  const clusters: ClusterData[] = [];
  const processed = new Set<number>();

  for (let i = 0; i < markers.length; i++) {
    if (processed.has(markers[i].id)) continue;

    const cluster: ClusterData = {
      id: `cluster-${markers[i].id}`,
      latitude: markers[i].coordinates.latitude,
      longitude: markers[i].coordinates.longitude,
      count: 1,
      markers: [markers[i]],
      isCluster: false
    };

    processed.add(markers[i].id);

    // Find nearby markers to cluster
    for (let j = i + 1; j < markers.length; j++) {
      if (processed.has(markers[j].id)) continue;

      const distance = calculateDistance(
        markers[i].coordinates.latitude,
        markers[i].coordinates.longitude,
        markers[j].coordinates.latitude,
        markers[j].coordinates.longitude
      );

      if (distance <= clusterRadius) {
        cluster.markers.push(markers[j]);
        cluster.count++;
        processed.add(markers[j].id);
      }
    }

    // Calculate cluster center
    if (cluster.count > 1) {
      const totalLat = cluster.markers.reduce((sum, marker) => sum + marker.coordinates.latitude, 0);
      const totalLon = cluster.markers.reduce((sum, marker) => sum + marker.coordinates.longitude, 0);
      
      cluster.latitude = totalLat / cluster.count;
      cluster.longitude = totalLon / cluster.count;
      cluster.isCluster = true;
    }

    clusters.push(cluster);
  }

  return clusters;
};

/**
 * Filter markers that are visible in the current region
 */
export const filterVisibleMarkers = (
  markers: MarkerData[],
  region: MapRegion,
  buffer: number = 0.1
): MarkerData[] => {
  const minLat = region.latitude - region.latitudeDelta / 2 - buffer;
  const maxLat = region.latitude + region.latitudeDelta / 2 + buffer;
  const minLon = region.longitude - region.longitudeDelta / 2 - buffer;
  const maxLon = region.longitude + region.longitudeDelta / 2 + buffer;

  return markers.filter(marker => {
    const { latitude, longitude } = marker.coordinates;
    return latitude >= minLat && latitude <= maxLat && longitude >= minLon && longitude <= maxLon;
  });
};

/**
 * Optimize marker rendering based on zoom level
 */
export const shouldRenderMarkers = (zoomLevel: number, markerCount: number): boolean => {
  // Don't render too many markers at low zoom levels
  if (zoomLevel < 8 && markerCount > 100) return false;
  if (zoomLevel < 10 && markerCount > 200) return false;
  if (zoomLevel < 12 && markerCount > 500) return false;
  return true;
};

