import { getRedisClient } from '../config/redis';
import { logger } from './logger';

export class CacheService {
  private defaultTTL: number = 3600; // 1 hour

  async get<T>(key: string): Promise<T | null> {
    try {
      const redis = getRedisClient();
      if (!redis.isOpen) {
        return null;
      }

      const value = await redis.get(key);
      if (!value) {
        return null;
      }

      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Cache get error', { key, error });
      return null;
    }
  }

  async set(key: string, value: any, ttl?: number): Promise<boolean> {
    try {
      const redis = getRedisClient();
      if (!redis.isOpen) {
        return false;
      }

      const serialized = JSON.stringify(value);
      const expiration = ttl || this.defaultTTL;

      await redis.setEx(key, expiration, serialized);
      return true;
    } catch (error) {
      logger.error('Cache set error', { key, error });
      return false;
    }
  }

  async delete(key: string): Promise<boolean> {
    try {
      const redis = getRedisClient();
      if (!redis.isOpen) {
        return false;
      }

      await redis.del(key);
      return true;
    } catch (error) {
      logger.error('Cache delete error', { key, error });
      return false;
    }
  }

  async invalidatePattern(pattern: string): Promise<number> {
    // TODO: Implement pattern-based invalidation
    // TODO: Use SCAN for large key sets
    return 0;
  }

  // TODO: Add cache warming strategies
  // TODO: Add cache statistics
  // TODO: Add distributed cache invalidation
}



