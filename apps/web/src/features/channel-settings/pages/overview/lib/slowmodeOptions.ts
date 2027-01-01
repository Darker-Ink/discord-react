import { MAX_SLOWMODE, SecondsIn } from '@discord/core';
import { intl, t } from '@discord/i18n';

const { Hour, Minute } = SecondsIn;

export const SLOWMODES = [
  0,
  5,
  10,
  15,
  30,
  Minute,
  2 * Minute,
  5 * Minute,
  10 * Minute,
  15 * Minute,
  30 * Minute,
  Hour,
  2 * Hour,
  MAX_SLOWMODE,
];

/** Only the largest unit, so 90 seconds are one minute. */
export const formatSlowmode = (seconds: number) => {
  if (seconds >= Hour) {
    return intl.formatToPlainString(t.DURATION_HOURS, { hours: Math.floor(seconds / Hour) });
  }

  if (seconds >= Minute) {
    return intl.formatToPlainString(t.DURATION_MINUTES, { minutes: Math.floor(seconds / Minute) });
  }

  return seconds > 0 ? intl.formatToPlainString(t.DURATION_SECONDS, { seconds }) : intl.string(t.FORM_LABEL_OFF);
};

/** For a number that someone typed. It can be in any unit that isn't too long. */
export const getTypedSlowmodes = (query: string) => {
  const amount = parseInt(query, 10);

  return Number.isNaN(amount)
    ? null
    : [amount, amount * Minute, amount * Hour].filter((value) => value <= MAX_SLOWMODE);
};
