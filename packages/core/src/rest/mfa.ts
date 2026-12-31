import { ErrorCode, MINUTE } from '@core/constants';
import type { APIError } from './apiError';

const MFA_PROMPT_TYPES = ['webauthn', 'totp', 'sms', 'password', 'backup'] as const;

export type MfaPromptType = (typeof MFA_PROMPT_TYPES)[number];

export interface MfaPromptMethod {
  type: MfaPromptType;

  /** For `webauthn`, what the security key signs (JSON). */
  challenge?: string;
}

/** What Discord wants before it does something important, for accounts that are already logged in. */
export interface MfaPrompt {
  ticket: string;
  methods: MfaPromptMethod[];
}

/**
 * Asks the user, and resolves with the token that `account.finishMfa` gives. When it rejects, because they closed it
 * for example, the request that needed it fails with the same error.
 */
export type MfaHandler = (prompt: MfaPrompt) => Promise<string>;

export const MFA_HEADER = 'X-Discord-MFA-Authorization';

/** Null when the error is something else. */
export const getMfaPrompt = ({ status, code, body }: APIError): MfaPrompt | null => {
  const prompt = body.mfa as MfaPrompt | undefined;

  if (status !== 401 || code !== ErrorCode.MfaRequired || !prompt) {
    return null;
  }

  return { ...prompt, methods: prompt.methods.filter(({ type }) => MFA_PROMPT_TYPES.includes(type)) };
};

/** How long Discord takes the same token again. */
const TOKEN_LIFETIME = 5 * MINUTE;

/** Keeps the last token, so doing a few important things in a row only asks once. */
export const createMfaTokens = () => {
  let last: { token: string; expiresAt: number } | null = null;

  return {
    get: () => (last && last.expiresAt > Date.now() ? last.token : null),

    set: (token: string) => {
      last = { token, expiresAt: Date.now() + TOKEN_LIFETIME };
    },

    clear: () => {
      last = null;
    },
  };
};
