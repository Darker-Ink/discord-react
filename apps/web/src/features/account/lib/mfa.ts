import type { MfaPromptType } from '@discord-react/core';
import { UserError } from '@/features/modals';

export type {
  MfaPrompt as MfaChallenge,
  MfaPromptMethod as MfaMethod,
  MfaPromptType as MfaMethodType,
} from '@discord-react/core';

export interface MfaAnswer {
  type: MfaPromptType;
  data: string;
}

export interface BackupCode {
  code: string;
  consumed: boolean;
}

export const MFA_METHOD_NAMES: Record<MfaPromptType, string> = {
  webauthn: 'Use a passkey or security key',
  totp: 'Use your authenticator app',
  sms: 'Use a code sent to your phone',
  password: 'Use your password',
  backup: 'Use a backup code',
};

/** The check was closed without an answer. */
export class MfaCancelledError extends UserError {
  override name = 'MfaCancelledError';

  constructor() {
    super('Multi-factor authentication cancelled');
  }
}
