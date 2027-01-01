import { ClientError } from '@core/lib';
import { APIError, getErrorMessage, isUnsolvedCaptcha } from '@core/rest';
import type { SendError } from '@core/types';

/** A file that can't be sent, with the code Discord has for it. */
export class UploadError extends ClientError {
  override name = 'UploadError';
}

export const toSendError = (error: unknown): SendError => ({
  status: error instanceof APIError && !isUnsolvedCaptcha(error) ? error.status : undefined,
  code: error instanceof APIError || error instanceof ClientError ? error.code : 0,
  message: error instanceof ClientError ? error.message : getErrorMessage(error),
  cause: error,
});
