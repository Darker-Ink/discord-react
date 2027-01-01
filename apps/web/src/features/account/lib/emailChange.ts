import { t, type PlainMessage } from '@discord/i18n';

export type EmailChangeStep = 'start' | 'code' | 'reason' | 'warning' | 'email' | 'done';

export type EmailChangeReason = 'employeeAsked' | 'someoneAsked' | 'newEmail' | 'other';

export const EMAIL_CHANGE_REASONS: { value: EmailChangeReason; name: PlainMessage }[] = [
  { value: 'employeeAsked', name: t.EMAIL_CHANGE_REASONING_DISCORD_EMPLOYEE_ASKED },
  { value: 'someoneAsked', name: t.EMAIL_CHANGE_REASONING_SOMEONE_ASKED },
  { value: 'newEmail', name: t.EMAIL_CHANGE_REASONING_NEW_EMAIL },
  { value: 'other', name: t.EMAIL_CHANGE_REASONING_SOMETHING_ELSE },
];

/** Being asked to change your email is how accounts get stolen. */
export const isScamReason = (reason: EmailChangeReason) => reason === 'employeeAsked' || reason === 'someoneAsked';

export const SCAMS_URL = 'https://discord.com/safety/understanding-and-avoiding-common-scams';
