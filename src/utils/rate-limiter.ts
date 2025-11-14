import { redis } from '@/lib/redis-client';
import { logger } from '@/lib/logger';

interface RateLimitConfig {
  maxAttempts: number;
  windowMs: number;
  blockDurationMs?: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
  blocked?: boolean;
}

/**
 * Rate limiter basado en Redis con sliding window
 */
export class RateLimiter {
  private config: Required<RateLimitConfig>;

  constructor(config: RateLimitConfig) {
    this.config = {
      maxAttempts: config.maxAttempts,
      windowMs: config.windowMs,
      blockDurationMs: config.blockDurationMs || config.windowMs * 2,
    };
  }

  /**
   * Verifica si una acción está permitida para un identificador
   */
  async check(identifier: string, action: string = 'default'): Promise<RateLimitResult> {
    const key = `ratelimit:${action}:${identifier}`;
    const blockKey = `${key}:blocked`;
    const now = Date.now();

    try {
      // Verificar si está bloqueado
      const isBlocked = await redis.get(blockKey);
      if (isBlocked) {
        const ttl = await redis.ttl(blockKey);
        return {
          allowed: false,
          remaining: 0,
          resetAt: new Date(now + ttl * 1000),
          blocked: true,
        };
      }

      // Remover intentos antiguos fuera de la ventana
      const windowStart = now - this.config.windowMs;
      await redis.zremrangebyscore(key, 0, windowStart);

      // Contar intentos en la ventana actual
      const attempts = await redis.zcard(key);

      if (attempts >= this.config.maxAttempts) {
        // Bloquear por exceder límite
        await redis.setex(
          blockKey,
          Math.floor(this.config.blockDurationMs / 1000),
          '1'
        );

        logger.warn({
          identifier,
          action,
          attempts,
          maxAttempts: this.config.maxAttempts,
        }, 'Rate limit exceeded - user blocked');

        return {
          allowed: false,
          remaining: 0,
          resetAt: new Date(now + this.config.blockDurationMs),
          blocked: true,
        };
      }

      // Registrar intento
      await redis.zadd(key, now, `${now}-${Math.random()}`);
      await redis.expire(key, Math.floor(this.config.windowMs / 1000));

      return {
        allowed: true,
        remaining: this.config.maxAttempts - attempts - 1,
        resetAt: new Date(now + this.config.windowMs),
      };
    } catch (error) {
      logger.error({ error, identifier, action }, 'Rate limiter error - allowing by default');
      // En caso de error de Redis, permitir la acción (fail open)
      return {
        allowed: true,
        remaining: this.config.maxAttempts,
        resetAt: new Date(now + this.config.windowMs),
      };
    }
  }

  /**
   * Resetea el contador para un identificador
   */
  async reset(identifier: string, action: string = 'default'): Promise<void> {
    const key = `ratelimit:${action}:${identifier}`;
    const blockKey = `${key}:blocked`;

    try {
      await redis.del(key);
      await redis.del(blockKey);
      logger.info({ identifier, action }, 'Rate limit reset');
    } catch (error) {
      logger.error({ error, identifier, action }, 'Failed to reset rate limit');
    }
  }
}

// Instancias pre-configuradas
export const loginRateLimiter = new RateLimiter({
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000, // 15 minutos
  blockDurationMs: 30 * 60 * 1000, // 30 minutos de bloqueo
});

export const registerRateLimiter = new RateLimiter({
  maxAttempts: 3,
  windowMs: 60 * 60 * 1000, // 1 hora
  blockDurationMs: 2 * 60 * 60 * 1000, // 2 horas de bloqueo
});

export const apiRateLimiter = new RateLimiter({
  maxAttempts: 100,
  windowMs: 60 * 1000, // 1 minuto
  blockDurationMs: 5 * 60 * 1000, // 5 minutos de bloqueo
});
