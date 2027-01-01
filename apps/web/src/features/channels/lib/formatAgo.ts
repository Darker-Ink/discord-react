import { SecondsIn } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { formatDate } from 'discord-mana';

/** A short time since something happened, like "5m ago", or the date when it's about a year or more. */
export const formatAgo = (date: Date, now = new Date()) => {
  const seconds = Math.max(0, (now.getTime() - date.getTime()) / 1000);

  if (seconds < SecondsIn.Hour) {
    return intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_MINUTES, {
      count: Math.max(1, Math.floor(seconds / SecondsIn.Minute)),
    });
  }

  if (seconds < SecondsIn.Day) {
    return intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_HOURS, { count: Math.floor(seconds / SecondsIn.Hour) });
  }

  if (seconds < 30 * SecondsIn.Day) {
    return intl.formatToPlainString(t.THREAD_BROWSER_TIMESTAMP_DAYS, { count: Math.floor(seconds / SecondsIn.Day) });
  }

  return seconds < 360 * SecondsIn.Day
    ? intl.string(t.THREAD_BROWSER_TIMESTAMP_MORE_THAN_MONTH)
    : formatDate(date, 'LL');
};
