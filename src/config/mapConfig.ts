/**
 * Map configuration constants
 */

export const MAP_CONFIG = {
  // Clustering configuration
  CLUSTERING: {
    MIN_CLUSTER_SIZE: 2,
    CLUSTER_RADIUS: {
      ZOOM_LEVEL_15_PLUS: 0.01, // Very close zoom - no clustering
      ZOOM_LEVEL_12_TO_15: 0.02, // Close zoom - small clusters
      ZOOM_LEVEL_9_TO_12: 0.05,  // Medium zoom - medium clusters
      ZOOM_LEVEL_6_TO_9: 0.1,    // Far zoom - large clusters
      ZOOM_LEVEL_6_MINUS: 0.2    // Very far zoom - very large clusters
    },
    MAX_MARKERS_AT_LOW_ZOOM: 100,
    MAX_MARKERS_AT_MEDIUM_ZOOM: 200,
    MAX_MARKERS_AT_HIGH_ZOOM: 500
  },

  // Geocoding configuration
  GEOCODING: {
    CACHE_EXPIRY_DAYS: 30,
    BATCH_SIZE: 10,
    RETRY_ATTEMPTS: 3,
    TIMEOUT_MS: 10000
  },

  // Map region defaults
  DEFAULT_REGION: {
    LATITUDE: 37.7749,
    LONGITUDE: -122.4194,
    LATITUDE_DELTA: 0.07,
    LONGITUDE_DELTA: 0.07
  },

  // Performance thresholds
  PERFORMANCE: {
    MAX_RENDER_TIME_MS: 100,
    MAX_MARKERS_WITHOUT_CLUSTERING: 50,
    VIEWPORT_BUFFER: 0.1
  },

  // Marker styling
  MARKERS: {
    CLUSTER_COLORS: {
      SMALL: '#4CAF50',    // 2-5 markers
      MEDIUM: '#FF9800',   // 6-15 markers
      LARGE: '#F44336',    // 16+ markers
      DEFAULT: '#2196F3'   // Default color
    },
    CLUSTER_SIZES: {
      SMALL: 40,
      MEDIUM: 50,
      LARGE: 60,
      DEFAULT: 45
    },
    PRODUCT_MARKER_SIZE: 100,
    ANIMATION_DURATION: 300
  }
};

export const getClusterColor = (count: number): string => {
  if (count >= 16) return MAP_CONFIG.MARKERS.CLUSTER_COLORS.LARGE;
  if (count >= 6) return MAP_CONFIG.MARKERS.CLUSTER_COLORS.MEDIUM;
  if (count >= 2) return MAP_CONFIG.MARKERS.CLUSTER_COLORS.SMALL;
  return MAP_CONFIG.MARKERS.CLUSTER_COLORS.DEFAULT;
};

export const getClusterSize = (count: number): number => {
  if (count >= 16) return MAP_CONFIG.MARKERS.CLUSTER_SIZES.LARGE;
  if (count >= 6) return MAP_CONFIG.MARKERS.CLUSTER_SIZES.MEDIUM;
  if (count >= 2) return MAP_CONFIG.MARKERS.CLUSTER_SIZES.SMALL;
  return MAP_CONFIG.MARKERS.CLUSTER_SIZES.DEFAULT;
};

