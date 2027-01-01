import { ClientError } from '@core/lib';

/** Discord's `reason_code` for it. */
const TIMEOUT = 2;

/** An app that got an interaction and didn't do anything with it. */
export class InteractionError extends ClientError {
  override name = 'InteractionError';

  readonly isTimeout: boolean;

  constructor(reason?: number) {
    super(reason === TIMEOUT ? "The application didn't respond in time" : 'This interaction failed');

    this.isTimeout = reason === TIMEOUT;
  }
}

export const createTimeoutError = () => new InteractionError(TIMEOUT);
