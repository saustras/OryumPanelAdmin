/**
 * Redis client wrapper
 * 
 * In browser: Uses localStorage-based mock
 * In Node.js/Server: Would use actual ioredis
 * 
 * Note: For production, rate limiting should be handled server-side
 */

// Always use browser mock in Vite client environment
export { redis } from './redis-client.browser';
