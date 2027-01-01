import { intl, t } from '@discord/i18n';
import { formatDate } from 'discord-mana';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** A short time since something happened, like "5m ago", or the date when it's about a year or more. */
export const formatAgo = (date: Date, now = new Date()) => {
  const seconds = Math.max(0, (now.getTime() - date.getTime()) / 1000);

  if (seconds < HOUR) {
    return intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_MINUTES, {
      count: Math.max(1, Math.floor(seconds / MINUTE)),
    });
  }

  if (seconds < DAY) {
    return intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_HOURS, { count: Math.floor(seconds / HOUR) });
  }

  if (seconds < 30 * DAY) {
    return intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_DAYS, { count: Math.floor(seconds / DAY) });
  }

  return seconds < 360 * DAY ? intl.string(t.THREAD_BROWSER_TIMESTAMP_MORE_THAN_MONTH) : formatDate(date, 'LL');
};
