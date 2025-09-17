
interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiry?: number; // optional expiry in milliseconds
}

type CacheStore = {
  [key: string]: CacheItem<any>;
};

// In-memory cache
const cache: CacheStore = {};

/**
 * Set data in cache with optional expiry time
 */
export function setCache<T>(key: string, data: T, expiryMs?: number): void {
  cache[key] = {
    data,
    timestamp: Date.now(),
    expiry: expiryMs ? Date.now() + expiryMs : undefined
  };
}

/**
 * Get data from cache if it exists and is not expired
 */
export function getCache<T>(key: string): T | null {
  const item = cache[key];
  
  if (!item) return null;
  
  // Check if item has expired
  if (item.expiry && Date.now() > item.expiry) {
    delete cache[key];
    return null;
  }
  
  return item.data as T;
}

/**
 * Clear a specific item from cache
 */
export function clearCache(key: string): void {
  delete cache[key];
}

/**
 * Clear all items from cache
 */
export function clearAllCache(): void {
  Object.keys(cache).forEach(key => {
    delete cache[key];
  });
}

/**
 * Generate a cache key specific to a month and year
 */
export function generateMonthCacheKey(type: string, year: number, month: number): string {
  return `${type}_${year}_${month}`;
}
