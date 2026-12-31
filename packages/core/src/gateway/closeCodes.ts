export const AUTHENTICATION_FAILED = 4004;

/** Our own, for when heartbeats aren't answered. Codes under 2000 would end the session. */
export const CONNECTION_LOST = 4000;

/** Reconnecting gives the same error again. */
const FATAL = new Set([4010, 4011, 4012, 4013, 4014]);

/** The session is gone, so connect with a new one. */
const ENDS_SESSION = new Set([1000, 1001, 4003, 4007, 4009]);

export const isFatal = (code: number) => FATAL.has(code);

export const endsSession = (code: number) => ENDS_SESSION.has(code);
