import rateLimit from 'express-rate-limit';
import { config } from '../config/config';
import { getRedisClient } from '../config/redis';

// TODO: Implement Redis-based rate limiting for distributed systems
// TODO: Make rate limits configurable per tenant
// TODO: Add different rate limits for different endpoints

export const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  // TODO: Use Redis store for production
  // store: new RedisStore({ client: getRedisClient() }),
});



