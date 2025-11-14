import { logger } from './logger';

/**
 * Mock Redis client for browser
 * In production, rate limiting should be handled by the backend API
 */
class RedisMock {
  private storage = new Map<string, any>();
  private expiry = new Map<string, number>();

  async connect() {
    logger.info('🔶 Using Redis Mock (Browser) - Rate limiting is simulated locally');
    return Promise.resolve();
  }

  async ping() {
    return 'PONG';
  }

  async get(key: string): Promise<string | null> {
    this.cleanExpired();
    return this.storage.get(key) || null;
  }

  async set(key: string, value: string): Promise<'OK'> {
    this.storage.set(key, value);
    return 'OK';
  }

  async setex(key: string, seconds: number, value: string): Promise<'OK'> {
    this.storage.set(key, value);
    this.expiry.set(key, Date.now() + seconds * 1000);
    return 'OK';
  }

  async del(...keys: string[]): Promise<number> {
    let deleted = 0;
    keys.forEach(key => {
      if (this.storage.delete(key)) {
        deleted++;
        this.expiry.delete(key);
      }
    });
    return deleted;
  }

  async ttl(key: string): Promise<number> {
    this.cleanExpired();
    const expiryTime = this.expiry.get(key);
    if (!expiryTime) return -1;
    return Math.max(0, Math.floor((expiryTime - Date.now()) / 1000));
  }

  async expire(key: string, seconds: number): Promise<number> {
    if (!this.storage.has(key)) return 0;
    this.expiry.set(key, Date.now() + seconds * 1000);
    return 1;
  }

  async zadd(key: string, score: number, member: string): Promise<number> {
    this.cleanExpired();
    let members = this.storage.get(key) || [];
    members = members.filter((m: any) => m.member !== member);
    members.push({ score, member });
    members.sort((a: any, b: any) => a.score - b.score);
    this.storage.set(key, members);
    return 1;
  }

  async zremrangebyscore(key: string, min: number, max: number): Promise<number> {
    this.cleanExpired();
    const members = this.storage.get(key) || [];
    const filtered = members.filter((m: any) => m.score < min || m.score > max);
    const removed = members.length - filtered.length;
    this.storage.set(key, filtered);
    return removed;
  }

  async zcard(key: string): Promise<number> {
    this.cleanExpired();
    const members = this.storage.get(key) || [];
    return members.length;
  }

  on(event: string, callback: Function) {
    // Mock event emitter
    if (event === 'connect') {
      setTimeout(() => callback(), 0);
    }
  }

  private cleanExpired() {
    const now = Date.now();
    const expiredKeys: string[] = [];
    
    this.expiry.forEach((expiryTime, key) => {
      if (expiryTime <= now) {
        expiredKeys.push(key);
      }
    });

    expiredKeys.forEach(key => {
      this.storage.delete(key);
      this.expiry.delete(key);
    });
  }
}

export const redis = new RedisMock();

// Auto-connect on import
redis.connect();
