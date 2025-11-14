import '@testing-library/jest-dom';
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock environment variables para tests
Object.defineProperty(import.meta, 'env', {
  value: {
    VITE_SUPABASE_URL: 'https://test.supabase.co',
    VITE_SUPABASE_ANON_KEY: 'test-key',
    VITE_REDIS_HOST: 'localhost',
    VITE_REDIS_PORT: '6379',
    VITE_ENV: 'test',
    DEV: false,
    PROD: false,
    MODE: 'test',
  },
  writable: true,
});
