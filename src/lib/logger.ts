/**
 * Production Logger Utility
 * Strips debug logs in production, keeps errors visible
 *
 * Usage:
 *   import { logger } from '@/lib/logger';
 *   logger.debug('[Live] Connected'); // Only in development
 *   logger.info('[WebSocket] Reconnected'); // Only in development
 *   logger.warn('[Auth] Token expiring soon'); // Development + Production
 *   logger.error('[API] Request failed'); // Development + Production
 */

const isDev = import.meta.env.DEV;

interface Logger {
  debug: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

/**
 * Create a namespaced logger for a specific module
 * @param namespace - Module name prefix (e.g., 'WebSocket', 'Live', 'Auth')
 */
export function createLogger(namespace: string): Logger {
  const prefix = `[${namespace}]`;

  return {
    debug: (...args: unknown[]) => {
      if (isDev) {
        console.debug(prefix, ...args);
      }
    },
    info: (...args: unknown[]) => {
      if (isDev) {
        console.info(prefix, ...args);
      }
    },
    warn: (...args: unknown[]) => {
      // Warnings visible in all environments
      console.warn(prefix, ...args);
    },
    error: (...args: unknown[]) => {
      // Errors always visible
      console.error(prefix, ...args);
    },
  };
}

/**
 * Default logger without namespace
 * Use createLogger() for module-specific logging
 */
export const logger: Logger = {
  debug: (...args: unknown[]) => {
    if (isDev) {
      console.debug(...args);
    }
  },
  info: (...args: unknown[]) => {
    if (isDev) {
      console.info(...args);
    }
  },
  warn: (...args: unknown[]) => {
    console.warn(...args);
  },
  error: (...args: unknown[]) => {
    console.error(...args);
  },
};

/**
 * Pre-built loggers for common modules
 */
export const wsLogger = createLogger('WebSocket');
export const authLogger = createLogger('Auth');
export const apiLogger = createLogger('API');

// ============================================================================
// CONSOLE FILTERING FOR BROWSER EXTENSION NOISE
// ============================================================================

/**
 * Patterns to filter from console output in production
 * These are typically from browser extensions like React DevTools
 */
const FILTERED_PATTERNS = [
  // React DevTools extension noise
  'installHook.js',
  'react_devtools',
  'backend.js',
  '__REACT_DEVTOOLS',

  // Other common extension noise
  'inpage.js',
  'contentscript.js',
  'extension://',
  'chrome-extension://',
  'moz-extension://',

  // Framer Motion color warnings (expected with oklab colors)
  'is not an animatable color',
  'oklab',
  'oklch',
] as const;

/**
 * Check if a message should be filtered
 */
function shouldFilter(args: unknown[]): boolean {
  for (const arg of args) {
    const str = String(arg);
    for (const pattern of FILTERED_PATTERNS) {
      if (str.includes(pattern)) {
        return true;
      }
    }

    // Check for stack traces from extensions
    if (
      typeof arg === 'object' &&
      arg !== null &&
      'stack' in arg &&
      typeof (arg as { stack?: unknown }).stack === 'string'
    ) {
      const stack = (arg as { stack: string }).stack;
      for (const pattern of FILTERED_PATTERNS) {
        if (stack.includes(pattern)) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Install console filter to reduce noise from browser extensions
 *
 * This filters out logs from:
 * - React DevTools (installHook.js, backend.js)
 * - Other browser extensions
 * - Framer Motion color warnings (expected with CSS color spaces)
 *
 * Call this once in your app initialization.
 *
 * @example
 * // In main.tsx or App.tsx
 * import { installConsoleFilter } from '@/lib/logger';
 * installConsoleFilter();
 */
export function installConsoleFilter(): void {
  // Only install in production to keep dev experience intact
  if (isDev) {
    return;
  }

  const originalConsole = {
    log: console.log,
    warn: console.warn,
    error: console.error,
    info: console.info,
    debug: console.debug,
  };

  console.log = (...args: unknown[]) => {
    if (!shouldFilter(args)) {
      originalConsole.log(...args);
    }
  };

  console.warn = (...args: unknown[]) => {
    if (!shouldFilter(args)) {
      originalConsole.warn(...args);
    }
  };

  console.error = (...args: unknown[]) => {
    if (!shouldFilter(args)) {
      originalConsole.error(...args);
    }
  };

  console.info = (...args: unknown[]) => {
    if (!shouldFilter(args)) {
      originalConsole.info(...args);
    }
  };

  console.debug = (...args: unknown[]) => {
    if (!shouldFilter(args)) {
      originalConsole.debug(...args);
    }
  };
}
