import type { MfaMethod } from '@discord-react/core';
import { t, type PlainMessage } from '@discord-react/intl';

interface MfaMethodInfo {
  /** In the list of methods. */
  name: PlainMessage;

  label: PlainMessage;
  placeholder: PlainMessage;
  autoComplete?: string;
  minLength: number;
  maxLength: number;

  /** What the field keeps of what's typed or pasted. */
  clean: (text: string) => string;
}

// Authenticator apps show codes with a space in the middle.
const keepSixDigits = (text: string) => text.replaceAll(/\s/g, '').slice(0, 6);

const SIX_DIGITS = {
  label: t.TWO_FA_ENTER_TOKEN_NO_BACKUP_LABEL,
  placeholder: t.TWO_FA_AUTH_CODE_NO_BACKUP,
  autoComplete: 'one-time-code',

  minLength: 6,

  // Leaves room for that space.
  maxLength: 7,

  clean: keepSixDigits,
};

export const MFA_METHODS: Record<MfaMethod, MfaMethodInfo> = {
  totp: { ...SIX_DIGITS, name: t.MFA_V2_TOTP_NAME },

  backup: {
    name: t.MFA_V2_BACKUP_NAME,
    label: t.TWO_FA_ENTER_BACKUP_LABEL,
    placeholder: t.TWO_FA_BACKUP_CODE,
    minLength: 8,
    maxLength: 11,
    clean: (text) => text,
  },

  sms: { ...SIX_DIGITS, name: t.MFA_V2_SMS_NAME },
};
