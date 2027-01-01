import { DAY, HOUR, MINUTE } from '@discord/core';
import { intl, t } from '@discord/i18n';

const MONTH = 30 * DAY;
const YEAR = 12 * MONTH;

const COUNTED = [
  { size: YEAR, joined: t.MEMBERS_TABLE_JOINED_AT_TIMESTAMP_MORE_THAN_YEAR },
  { size: MONTH, joined: t.MEMBERS_TABLE_JOINED_AT_TIMESTAMP_MORE_THAN_MONTH },
  { size: DAY, joined: t.MEMBERS_TABLE_JOINED_AT_TIMESTAMP_DAYS },
  { size: HOUR, joined: t.MEMBERS_TABLE_JOINED_AT_TIMESTAMP_HOURS },
  { size: MINUTE, joined: t.MEMBERS_TABLE_JOINED_AT_TIMESTAMP_MINUTES },
];

const count = (time: number, units: typeof COUNTED) => {
  const passed = Date.now() - time;
  const unit = units.find(({ size }) => passed >= size);

  return unit && intl.formatToPlainString(unit.joined, { count: Math.floor(passed / unit.size) });
};

/** Since when someone is in the server, like "3 mins ago". */
export const getJoinedText = (time: number) => {
  return count(time, COUNTED) ?? intl.string(t.MEMBERS_TABLE_JOINED_AT_TIMESTAMP_SECONDS);
};

/** How old an account is. Less than a day is always the same. */
export const getRegisteredText = (time: number) => {
  return (
    count(
      time,
      COUNTED.filter(({ size }) => size >= DAY),
    ) ?? intl.string(t.MEMBERS_TABLE_ACCOUNT_AGE_TIMESTAMP_HOURS)
  );
};

const LONG_FORMAT = { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' } as const;

export const formatLongDate = (time: number) => new Date(time).toLocaleDateString(intl.currentLocale, LONG_FORMAT);
