const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** In seconds. */
export const TIMEOUT_DURATIONS = [
  { value: MINUTE, label: '60 secs' },
  { value: 5 * MINUTE, label: '5 mins' },
  { value: 10 * MINUTE, label: '10 mins' },
  { value: HOUR, label: '1 hour' },
  { value: DAY, label: '1 day' },
  { value: 7 * DAY, label: '1 week' },
];

export const DEFAULT_TIMEOUT = MINUTE;

export const TIMEOUT_ARTICLE = '4413305239191';
