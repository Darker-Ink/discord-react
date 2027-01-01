import type { CaptureError } from '@core/types';

const ERRORS: Record<string, CaptureError> = {
  NotAllowedError: 'denied',
  SecurityError: 'denied',
  NotFoundError: 'not-found',
  OverconstrainedError: 'not-found',
};

/** Browsers say it with the name of the error. */
export const getCaptureError = (error: unknown): CaptureError =>
  ERRORS[(error as Error | null)?.name ?? ''] ?? 'failed';
