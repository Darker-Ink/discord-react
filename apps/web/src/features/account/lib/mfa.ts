import { UserError } from '@/features/modals';

export type MfaMethodType = 'webauthn' | 'totp' | 'sms' | 'password' | 'backup';

export interface MfaMethod {
  type: MfaMethodType;

  /** For `webauthn`, what the security key signs (JSON). */
  challenge?: string;
}

/** What Discord answers when a request needs another check (error 60003). */
export interface MfaChallenge {
  ticket: string;
  methods: MfaMethod[];
}

export interface MfaAnswer {
  type: MfaMethodType;
  data: string;
}

export interface BackupCode {
  code: string;
  consumed: boolean;
}

export const MFA_METHOD_NAMES: Record<MfaMethodType, string> = {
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
