import { APIError, getErrorMessage } from '@core/rest';
import type { SendError } from '@core/types';

/** A file that can't be sent, with the code Discord has for it. */
export class UploadError extends Error {
  override name = 'UploadError';

  readonly code: number;

  constructor(code: number, message: string) {
    super(message);

    this.code = code;
  }
}

export const toSendError = (error: unknown): SendError => ({
  status: error instanceof APIError ? error.status : undefined,
  code: error instanceof APIError || error instanceof UploadError ? error.code : 0,
  message: error instanceof UploadError ? error.message : getErrorMessage(error),
});
