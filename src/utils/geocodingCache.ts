/**
 * Geocoding Cache Utility
 * Caches geocoded coordinates to avoid repeated API calls
 */

import { storage } from '../storage';

export interface CachedCoordinate {
  latitude: number;
  longitude: number;
  timestamp: number;
  address: string;
}

export interface GeocodingResult {
  latitude: number;
  longitude: number;
  cached: boolean;
}

const CACHE_EXPIRY_DAYS = 30; // Cache coordinates for 30 days
const CACHE_KEY_PREFIX = 'geocoding_cache_';

/**
 * Generate cache key for an address
 */
const getCacheKey = (address: string): string => {
  return `${CACHE_KEY_PREFIX}${address.toLowerCase().replace(/\s+/g, '_')}`;
};

/**
 * Check if cached coordinate is still valid
 */
const isCacheValid = (cached: CachedCoordinate): boolean => {
  const now = Date.now();
  const expiryTime = CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000; // Convert days to milliseconds
  return (now - cached.timestamp) < expiryTime;
};

/**
 * Get cached coordinates for an address
 */
export const getCachedCoordinates = (address: string): GeocodingResult | null => {
  try {
    const cacheKey = getCacheKey(address);
    const cached = storage.getString(cacheKey);
    
    if (cached) {
      const parsedCache: CachedCoordinate = JSON.parse(cached);
      
      if (isCacheValid(parsedCache)) {
        console.log(`✅ Using cached coordinates for: ${address}`);
        return {
          latitude: parsedCache.latitude,
          longitude: parsedCache.longitude,
          cached: true
        };
      } else {
        // Remove expired cache
        storage.delete(cacheKey);
        console.log(`🗑️ Removed expired cache for: ${address}`);
      }
    }
  } catch (error) {
    console.error('Error reading geocoding cache:', error);
  }
  
  return null;
};

/**
 * Cache coordinates for an address
 */
export const cacheCoordinates = (
  address: string,
  latitude: number,
  longitude: number
): void => {
  try {
    const cacheKey = getCacheKey(address);
    const cacheData: CachedCoordinate = {
      latitude,
      longitude,
      timestamp: Date.now(),
      address: address.toLowerCase()
    };
    
    storage.set(cacheKey, JSON.stringify(cacheData));
    console.log(`💾 Cached coordinates for: ${address}`);
  } catch (error) {
    console.error('Error caching coordinates:', error);
  }
};

/**
 * Batch geocode addresses with caching
 */
export const batchGeocode = async (
  addresses: string[],
  geocodeFunction: (address: string) => Promise<{ latitude: number; longitude: number } | null>
): Promise<Map<string, GeocodingResult>> => {
  const results = new Map<string, GeocodingResult>();
  const uncachedAddresses: string[] = [];
  
  // Check cache first
  for (const address of addresses) {
    const cached = getCachedCoordinates(address);
    if (cached) {
      results.set(address, cached);
    } else {
      uncachedAddresses.push(address);
    }
  }
  
  // Geocode uncached addresses
  console.log(`📍 Geocoding ${uncachedAddresses.length} uncached addresses...`);
  
  for (const address of uncachedAddresses) {
    try {
      const result = await geocodeFunction(address);
      if (result) {
        const geocodingResult: GeocodingResult = {
          latitude: result.latitude,
          longitude: result.longitude,
          cached: false
        };
        
        results.set(address, geocodingResult);
        cacheCoordinates(address, result.latitude, result.longitude);
      }
    } catch (error) {
      console.error(`Error geocoding address: ${address}`, error);
    }
  }
  
  return results;
};

/**
 * Clear expired cache entries
 */
export const clearExpiredCache = (): void => {
  try {
    const keys = storage.getAllKeys();
    const expiredKeys: string[] = [];
    
    for (const key of keys) {
      if (key.startsWith(CACHE_KEY_PREFIX)) {
        const cached = storage.getString(key);
        if (cached) {
          const parsedCache: CachedCoordinate = JSON.parse(cached);
          if (!isCacheValid(parsedCache)) {
            expiredKeys.push(key);
          }
        }
      }
    }
    
    for (const key of expiredKeys) {
      storage.delete(key);
    }
    
    if (expiredKeys.length > 0) {
      console.log(`🗑️ Cleared ${expiredKeys.length} expired geocoding cache entries`);
    }
  } catch (error) {
    console.error('Error clearing expired cache:', error);
  }
};

/**
 * Get cache statistics
 */
export const getCacheStats = (): { total: number; valid: number; expired: number } => {
  try {
    const keys = storage.getAllKeys();
    let total = 0;
    let valid = 0;
    let expired = 0;
    
    for (const key of keys) {
      if (key.startsWith(CACHE_KEY_PREFIX)) {
        total++;
        const cached = storage.getString(key);
        if (cached) {
          const parsedCache: CachedCoordinate = JSON.parse(cached);
          if (isCacheValid(parsedCache)) {
            valid++;
          } else {
            expired++;
          }
        }
      }
    }
    
    return { total, valid, expired };
  } catch (error) {
    console.error('Error getting cache stats:', error);
    return { total: 0, valid: 0, expired: 0 };
  }
};

