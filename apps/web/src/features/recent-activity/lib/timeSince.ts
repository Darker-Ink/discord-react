import { DAY, HOUR, MINUTE, SECOND } from '@discord/core';
import { intl, t } from '@discord/i18n';

const WEEK = 7 * DAY;
const MONTH = 30 * DAY;

/** From the shortest: up to what time it's used, and what it counts. */
const UNITS = [
  {
    until: MINUTE,
    unit: SECOND,
    short: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_SECONDS_AGO,
    long: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_SECONDS_AGO_A11Y,
  },
  {
    until: HOUR,
    unit: MINUTE,
    short: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_MINUTES_AGO,
    long: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_MINUTES_AGO_A11Y,
  },
  {
    until: 12 * HOUR,
    unit: HOUR,
    short: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_HOURS_AGO,
    long: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_HOURS_AGO_A11Y,
  },
  {
    until: 9 * DAY,
    unit: DAY,
    short: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_DAYS_AGO,
    long: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_DAYS_AGO_A11Y,
  },
  {
    until: 4 * WEEK,
    unit: WEEK,
    short: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_WEEKS_AGO,
    long: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_WEEKS_AGO_A11Y,
  },
  {
    until: Infinity,
    unit: MONTH,
    short: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_MONTHS_AGO,
    long: t.MEMBER_LIST_CONTENT_FEED_TIMESTAMP_MONTHS_AGO_A11Y,
  },
];

/** "3h ago", and "3 hours ago" for screen readers. */
export const getTimeSince = (date: number) => {
  const passed = Math.max(0, Date.now() - date);
  const { unit, short, long } = UNITS.find(({ until }) => passed < until)!;
  const count = Math.round(passed / unit);

  return { text: intl.formatToPlainString(short, { count }), a11yText: intl.formatToPlainString(long, { count }) };
};
