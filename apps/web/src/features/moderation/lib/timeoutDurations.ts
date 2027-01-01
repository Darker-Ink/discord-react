import { intl, t } from '@discord/i18n';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** In seconds. */
export const getTimeoutDurations = () => [
  { value: MINUTE, label: intl.formatToPlainString(t.DURATION_SECS, { secs: 60 }) },
  { value: 5 * MINUTE, label: intl.formatToPlainString(t.DURATION_MINS, { mins: 5 }) },
  { value: 10 * MINUTE, label: intl.formatToPlainString(t.DURATION_MINS, { mins: 10 }) },
  { value: HOUR, label: intl.formatToPlainString(t.DURATION_HOURS, { hours: 1 }) },
  { value: DAY, label: intl.formatToPlainString(t.DURATION_DAYS, { days: 1 }) },
  { value: 7 * DAY, label: intl.formatToPlainString(t.DURATION_WEEKS, { weeks: 1 }) },
];

export const DEFAULT_TIMEOUT = MINUTE;

export const TIMEOUT_ARTICLE = '4413305239191';
