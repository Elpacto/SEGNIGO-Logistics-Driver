/**
 * Error Message Utilities
 *
 * Centralized error handling utilities for consistent user-facing error messages.
 * Filters out technical errors (Zod, TypeError, etc.) and provides user-friendly alternatives.
 *
 * @module error-utils
 * @see src/app/config/query-client.config.ts
 */

/**
 * Technical error patterns that should be hidden from users
 * SECURITY: These patterns indicate internal implementation details that should never be exposed
 */
const TECHNICAL_ERROR_PATTERNS = [
  // JavaScript/TypeScript runtime errors
  '_zod',
  'Cannot read properties of undefined',
  'Cannot read property',
  'TypeError:',
  'ReferenceError:',
  'SyntaxError:',
  "reading '",
  'undefined is not',
  'null is not',
  'is not a function',
  'is not defined',
  '.parse(',
  'safeParse',
  'ZodError',
  'at Object.',
  'at Module.',
  'at Function.',
  // Zod validation error patterns (raw JSON format - 2025-12-22)
  '"code":',
  '"path":',
  'invalid_value',
  'invalid_type',
  'invalid_enum_value',
  'unrecognized_keys',
  'invalid_arguments',
  // Database/Prisma errors (2025-12-22)
  'prisma',
  'pool',
  'sql',
  'query failed',
  'database',
  'ECONNREFUSED',
  'connection',
  'timeout',
  'ETIMEDOUT',
  'ENOTFOUND',
  'socket',
  'redis',
  'unique constraint',
  'foreign key',
  'constraint failed',
  'constraint violated',
  'fkey',
  'violation',
  'invocation',
  'internal error',
] as const;

/**
 * User-friendly error messages for common error types
 */
const USER_FRIENDLY_MESSAGES = {
  network: 'Unable to connect. Please check your internet connection.',
  timeout: 'The request took too long. Please try again.',
  auth: 'Your session has expired. Please log in again.',
  permission: "You don't have permission to perform this action.",
  notFound: 'The requested resource was not found.',
  conflict: 'This action conflicts with existing data. Please refresh and try again.',
  validation: 'Please check your input and try again.',
  server: 'Something went wrong on our end. Please try again or contact support.',
} as const;

/**
 * Loosely-typed shape covering the union of error formats this module handles:
 * RFC 7807 problem details, Axios errors, native Errors, and plain objects.
 * Every field is optional so callers can pass `unknown` errors that we narrow
 * via optional chaining without tripping the `no-unsafe-*` rules.
 */
export interface LooseError {
  problem?: { detail?: string; title?: string };
  response?: {
    status?: number;
    data?: { message?: string; detail?: string; error?: string; title?: string };
  };
  data?: { message?: string; detail?: string };
  message?: string;
  error?: string;
  status?: number;
  code?: string;
  name?: string;
  stack?: string;
  isAxiosError?: boolean;
  toString?: () => string;
}

/**
 * Coerce an unknown error into the loose shape for safe optional-chain reads.
 * The cast is sound because every field is optional; missing fields read as
 * `undefined` rather than throwing.
 */
export function asLooseError(error: unknown): LooseError {
  return (error ?? {}) as LooseError;
}

/**
 * Check if an error message is technical and should be sanitized
 * Case-insensitive matching for better coverage
 */
function isTechnicalError(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  return TECHNICAL_ERROR_PATTERNS.some((pattern) => lowerMessage.includes(pattern.toLowerCase()));
}

/**
 * Sanitize error message for user-facing display
 *
 * @param rawMessage - Raw error message (possibly technical)
 * @param fallbackMessage - User-friendly fallback message
 * @returns Sanitized, user-friendly error message
 *
 * @example
 * ```ts
 * const userMessage = sanitizeErrorMessage(
 *   "Cannot read properties of undefined (reading '_zod')",
 *   "Failed to load data"
 * );
 * // Returns: "Failed to load data. Please try again."
 * ```
 */
export function sanitizeErrorMessage(
  rawMessage: string | undefined | null,
  fallbackMessage = 'An unexpected error occurred'
): string {
  // Handle null/undefined
  if (!rawMessage) {
    return `${fallbackMessage}. Please try again.`;
  }

  // Convert to string if needed
  const message = String(rawMessage);

  // Check if it's a technical error
  if (isTechnicalError(message)) {
    return `${fallbackMessage}. Please try again.`;
  }

  // Return the original message if it's user-friendly
  return message;
}

/**
 * Extract user-friendly error message from various error object formats
 *
 * @param error - Error object (Axios, native Error, or any object)
 * @param fallbackMessage - User-friendly fallback message
 * @returns Sanitized, user-friendly error message
 *
 * @example
 * ```ts
 * try {
 *   await apiCall();
 * } catch (error) {
 *   const message = extractErrorMessage(error, 'Failed to save data');
 *   toast.error(message);
 * }
 * ```
 */
export function extractErrorMessage(
  error: unknown,
  fallbackMessage = 'An unexpected error occurred'
): string {
  try {
    const err = asLooseError(error);
    // Only fall back to toString() for genuine objects — matches the prior
    // optional-chain behavior where a null/undefined error skipped this branch.
    const toStringResult =
      typeof error === 'object' && error !== null ? err.toString?.() : undefined;
    // Priority order for error message extraction
    const rawMessage =
      err.problem?.detail || // RFC 7807 Problem Details
      err.response?.data?.message || // Axios error (primary)
      err.response?.data?.detail || // Axios error (alternative)
      err.response?.data?.error || // Axios error (another format)
      err.data?.message || // Direct data object
      err.data?.detail || // Direct data object (alternative)
      err.message || // Standard Error object
      err.error || // Simple error property
      toStringResult || // Object with toString()
      fallbackMessage;

    return sanitizeErrorMessage(rawMessage, fallbackMessage);
  } catch {
    // Fallback if extraction fails
    return `${fallbackMessage}. Please try again.`;
  }
}

/**
 * Format error for logging (preserves technical details)
 *
 * @param error - Error object
 * @returns Formatted error object for console/logging
 *
 * @example
 * ```ts
 * try {
 *   await apiCall();
 * } catch (error) {
 *   console.error('API Error:', formatErrorForLogging(error));
 * }
 * ```
 */
export function formatErrorForLogging(error: unknown): Record<string, unknown> {
  try {
    const err = asLooseError(error);
    return {
      message: err.message,
      status: err.status || err.response?.status,
      code: err.code,
      name: err.name,
      response: err.response?.data,
      stack: err.stack,
      timestamp: new Date().toISOString(),
    };
  } catch {
    // Fallback if error object is malformed
    return {
      message: 'Error formatting failed',
      error: String(error),
      timestamp: new Date().toISOString(),
    };
  }
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  const err = asLooseError(error);
  return (
    err.code === 'ERR_NETWORK' ||
    err.code === 'ECONNABORTED' ||
    err.message?.includes('Network Error') === true ||
    err.message?.includes('timeout') === true ||
    !navigator.onLine
  );
}

/**
 * Check if error is an authentication error
 */
export function isAuthError(error: unknown): boolean {
  const err = asLooseError(error);
  const status = err.status || err.response?.status;
  return status === 401 || status === 403;
}

/**
 * Check if error is a validation error
 */
export function isValidationError(error: unknown): boolean {
  const err = asLooseError(error);
  const status = err.status || err.response?.status;
  return status === 400 || status === 422;
}

/**
 * Get HTTP status code from error
 */
export function getErrorStatus(error: unknown): number | null {
  const err = asLooseError(error);
  return err.status || err.response?.status || null;
}

/**
 * Create a standardized error response
 *
 * @param message - User-friendly error message
 * @param details - Optional error details for debugging
 * @returns Standardized error object
 */
export interface StandardError {
  message: string;
  userMessage: string;
  isUserFacing: boolean;
  details?: unknown;
  timestamp: string;
}

export function createStandardError(message: string, details?: unknown): StandardError {
  return {
    message: sanitizeErrorMessage(message),
    userMessage: sanitizeErrorMessage(message),
    isUserFacing: true,
    details,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Type guard for Error objects
 */
export function isError(value: unknown): value is Error {
  return value instanceof Error;
}

/**
 * Type guard for Axios errors
 */
export function isAxiosError(error: unknown): boolean {
  return asLooseError(error).isAxiosError === true;
}

/**
 * Get user-friendly error message with smart status-based handling
 *
 * This is the PRIMARY function for getting error messages to display to users.
 * It handles all error types and provides appropriate user-friendly messages.
 *
 * @param error - Any error object (ApiError, Axios, Error, or unknown)
 * @returns User-friendly error message safe for display
 *
 * @example
 * ```ts
 * onError: (error) => {
 *   toast({
 *     title: 'Operation Failed',
 *     description: getErrorMessage(error),
 *     variant: 'destructive',
 *   });
 * }
 * ```
 */
export function getErrorMessage(error: unknown): string {
  // 1. Handle ApiError (from apiClient - already sanitized)
  if (error && typeof error === 'object' && 'problem' in error) {
    const apiError = error as { problem: { detail: string }; status: number };
    return apiError.problem?.detail || USER_FRIENDLY_MESSAGES.server;
  }

  // 2. Extract raw message and status code
  let rawMessage = '';
  let statusCode = 0;

  if (error && typeof error === 'object') {
    const err = asLooseError(error);

    // Extract status code from various formats
    statusCode = err.status || err.response?.status || 0;

    // Extract message in priority order
    rawMessage =
      err.problem?.detail ||
      err.response?.data?.message ||
      err.response?.data?.detail ||
      err.response?.data?.error ||
      err.message ||
      '';
  } else if (typeof error === 'string') {
    rawMessage = error;
  }

  // 3. Map by HTTP status code first (most reliable)
  if (statusCode === 401 || statusCode === 403) {
    return USER_FRIENDLY_MESSAGES.auth;
  }
  if (statusCode === 404) {
    return USER_FRIENDLY_MESSAGES.notFound;
  }
  if (statusCode === 409) {
    return USER_FRIENDLY_MESSAGES.conflict;
  }
  if (statusCode === 422 || statusCode === 400) {
    // For validation errors, return original message if it's not technical
    if (rawMessage && !isTechnicalError(rawMessage)) {
      return rawMessage;
    }
    return USER_FRIENDLY_MESSAGES.validation;
  }
  if (statusCode >= 500) {
    return USER_FRIENDLY_MESSAGES.server;
  }

  // 4. Check for specific error patterns in message
  const lowerMessage = rawMessage.toLowerCase();

  if (lowerMessage.includes('network') || lowerMessage.includes('fetch failed')) {
    return USER_FRIENDLY_MESSAGES.network;
  }
  if (lowerMessage.includes('timeout') || lowerMessage.includes('timed out')) {
    return USER_FRIENDLY_MESSAGES.timeout;
  }

  // 5. Sanitize technical errors
  if (rawMessage && isTechnicalError(rawMessage)) {
    return USER_FRIENDLY_MESSAGES.server;
  }

  // 6. Return original message if it seems safe, otherwise generic
  return rawMessage || 'An unexpected error occurred. Please try again.';
}
