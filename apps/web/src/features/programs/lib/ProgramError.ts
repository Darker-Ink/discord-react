/* eslint-disable text/no-hardcoded-text -- These words are for programs, which get the same ones from Discord. */

/** What's wrong with a request. Programs know these numbers from Discord. */
export const ErrorCode = {
  Unknown: 1000,
  InvalidPayload: 4000,
  InvalidCommand: 4002,
  InvalidEvent: 4004,
  InvalidInvite: 4011,
  InvalidActivitySecret: 5005,
};

/** Why a connection ends. */
export const CLOSE_REASONS = {
  loggedOut: { code: 1000, reason: 'User logged out' },
  noClientId: { code: 4000, reason: 'No Client ID Specified' },
  invalidClientId: { code: 4000, reason: 'Invalid Client ID' },
};

/** What a program hears when it isn't to blame. */
export const UNKNOWN_ERROR = { code: ErrorCode.Unknown, message: 'Unknown Error' };

/** An answer for a program that did something wrong. */
export class ProgramError extends Error {
  readonly code: number;

  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}
