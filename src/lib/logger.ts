import pino from 'pino';

const isDevelopment = import.meta.env.VITE_ENV === 'development' || import.meta.env.DEV;

export const logger = pino({
  level: isDevelopment ? 'debug' : 'info',
  browser: {
    asObject: true,
    serialize: true,
  },
  formatters: {
    level: (label) => {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

// Helper methods para logging estructurado
export const logError = (error: Error, context?: Record<string, any>) => {
  logger.error({
    err: {
      type: error.name,
      message: error.message,
      stack: error.stack,
    },
    ...context,
  });
};

export const logInfo = (message: string, context?: Record<string, any>) => {
  logger.info({ message, ...context });
};

export const logWarn = (message: string, context?: Record<string, any>) => {
  logger.warn({ message, ...context });
};

export const logDebug = (message: string, context?: Record<string, any>) => {
  logger.debug({ message, ...context });
};
