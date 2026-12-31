import type { MfaMethod } from '@discord-react/core';

interface MfaMethodInfo {
  /** In the list of methods. */
  name: string;

  label: string;
  placeholder: string;
  autoComplete?: string;
  maxLength: number;

  /** What the field keeps of what's typed or pasted. */
  clean: (text: string) => string;

  isComplete: (code: string) => boolean;
}

// Authenticator apps show codes with a space in the middle.
const keepSixDigits = (text: string) => text.replaceAll(/\s/g, '').slice(0, 6);

const SIX_DIGITS = {
  label: 'Enter Discord Auth Code',
  placeholder: '6-digit authentication code',
  autoComplete: 'one-time-code',

  // Leaves room for that space.
  maxLength: 7,

  clean: keepSixDigits,
  isComplete: (code: string) => code.length === 6,
};

export const MFA_METHODS: Record<MfaMethod, MfaMethodInfo> = {
  totp: { ...SIX_DIGITS, name: 'Use your authenticator app' },

  backup: {
    name: 'Use a backup code',
    label: 'Enter Discord Backup Code',
    placeholder: '8-digit backup code',
    maxLength: 11,
    clean: (text) => text,
    isComplete: (code) => code.length >= 8,
  },

  sms: { ...SIX_DIGITS, name: 'Use a code sent to your phone' },
};
