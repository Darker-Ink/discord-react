import type { MfaMethod } from '@discord-react/core';

interface MfaMethodInfo {
  /** In the list of methods. */
  name: string;

  label: string;
  placeholder: string;
  description?: string;
  minLength: number;
  isNumeric: boolean;

  /** What's sent for the text in the field. */
  normalize: (code: string) => string;
}

// Authenticator apps show codes with a space in the middle.
const keepDigits = (code: string) => code.replaceAll(/\D/g, '');

export const MFA_METHODS: Record<MfaMethod, MfaMethodInfo> = {
  totp: {
    name: 'Use your authenticator app',
    label: 'Enter Discord Auth Code',
    placeholder: '6-digit authentication code',
    minLength: 6,
    isNumeric: true,
    normalize: keepDigits,
  },

  sms: {
    name: 'Use a code sent to your phone',
    label: 'Enter Discord Auth Code',
    placeholder: '6-digit authentication code',
    minLength: 6,
    isNumeric: true,
    normalize: keepDigits,
  },

  backup: {
    name: 'Use a backup code',
    label: 'Enter Discord Backup Code',
    placeholder: '8-digit backup code',
    description: 'Every backup code works only once.',
    minLength: 8,
    isNumeric: false,
    normalize: (code) => code.replaceAll(/[\s-]/g, ''),
  },
};
