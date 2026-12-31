export type EmailChangeStep = 'start' | 'code' | 'reason' | 'warning' | 'email' | 'done';

export type EmailChangeReason = 'employeeAsked' | 'someoneAsked' | 'newEmail' | 'other';

export const EMAIL_CHANGE_REASONS: { value: EmailChangeReason; name: string }[] = [
  { value: 'employeeAsked', name: 'A Discord employee asked me to' },
  { value: 'someoneAsked', name: 'Someone asked me to' },
  { value: 'newEmail', name: 'I recently created a new email' },
  { value: 'other', name: 'Something else' },
];

/** Being asked to change your email is how accounts get stolen. */
export const isScamReason = (reason: EmailChangeReason) => reason === 'employeeAsked' || reason === 'someoneAsked';

export const SCAMS_URL = 'https://discord.com/safety/understanding-and-avoiding-common-scams';
