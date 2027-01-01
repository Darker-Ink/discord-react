import type { MfaPromptType } from '@discord-react/core';
import { t, type PlainMessage } from '@discord-react/intl';
import { UserError } from '@/features/modals';

export type {
  MfaPrompt as MfaChallenge,
  MfaPromptMethod as MfaMethod,
  MfaPromptType as MfaMethodType,
} from '@discord-react/core';

export const MFA_METHOD_NAMES: Record<MfaPromptType, PlainMessage> = {
  webauthn: t.MFA_V2_WEBAUTHN_NAME,
  totp: t.MFA_V2_TOTP_NAME,
  sms: t.MFA_V2_SMS_NAME,
  password: t.MFA_V2_PASSWORD_NAME,
  backup: t.MFA_V2_BACKUP_NAME,
};

/** The check was closed without an answer. */
export class MfaCancelledError extends UserError {
  override name = 'MfaCancelledError';

  constructor() {
    super('Multi-factor authentication cancelled');
  }
}
