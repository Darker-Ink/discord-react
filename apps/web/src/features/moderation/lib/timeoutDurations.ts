import { SecondsIn } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** In seconds. */
export const getTimeoutDurations = () => [
  { value: SecondsIn.Minute, label: intl.formatToPlainString(t.DURATION_SECS, { secs: 60 }) },
  { value: 5 * SecondsIn.Minute, label: intl.formatToPlainString(t.DURATION_MINS, { mins: 5 }) },
  { value: 10 * SecondsIn.Minute, label: intl.formatToPlainString(t.DURATION_MINS, { mins: 10 }) },
  { value: SecondsIn.Hour, label: intl.formatToPlainString(t.DURATION_HOURS, { hours: 1 }) },
  { value: SecondsIn.Day, label: intl.formatToPlainString(t.DURATION_DAYS, { days: 1 }) },
  { value: 7 * SecondsIn.Day, label: intl.formatToPlainString(t.DURATION_WEEKS, { weeks: 1 }) },
];

export const DEFAULT_TIMEOUT = SecondsIn.Minute;
