import { getWeekOfMonth, getRepeat, type RecurrenceRule, type Repeat } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { formatDate } from 'discord-mana';
import { formatMonthDay, formatWeekday } from './dates';

/** What to pick from for an event that starts at this time. */
export const getRepeatOptions = (start: Date, current: Repeat) => {
  // The short name that fits in a list. It's only different from `formatWeekday` in some languages, like Thai.
  const weekday = formatDate(start, 'dddd');

  const nth = getWeekOfMonth(start.getDate());
  const date = formatMonthDay(start);
  const isWeekend = [0, 6].includes(start.getDay());

  const options: [Repeat, string][] = [
    ['none', intl.string(t.CREATE_EVENT_RECUR_NONE)],
    ['weekly', intl.formatToPlainString(t.CREATE_EVENT_RECUR_WEEKLY, { weekday })],
    ['biweekly', intl.formatToPlainString(t.CREATE_EVENT_RECUR_BIWEEKLY, { weekday })],
    ['monthly', intl.formatToPlainString(t.CREATE_EVENT_RECUR_MONTHLY, { nth, weekday })],
    ['yearly', intl.formatToPlainString(t.CREATE_EVENT_RECUR_YEARLY, { date })],
    ['daily', intl.string(t.CREATE_EVENT_RECUR_DAILY)],
  ];

  if (!isWeekend) {
    options.push(['weekdays', intl.string(t.CREATE_EVENT_RECUR_WEEKDAYS)]);
  }

  // Only Discord's staff can pick this one, but it has to show for events that have it.
  if (current === 'weekends') {
    options.push(['weekends', intl.string(t.CREATE_EVENT_RECUR_WEEKENDS)]);
  }

  return options.map(([value, label]) => ({ id: value, value, label }));
};

export const describeRepeat = (rule: RecurrenceRule, start: Date) => {
  const weekday = formatWeekday(start);

  switch (getRepeat(rule, start)) {
    case 'none':
      return null;

    case 'daily':
      return intl.string(t.GUILD_SCHEDULED_EVENT_REPEATS_DAILY);

    case 'weekdays':
      return intl.string(t.GUILD_SCHEDULED_EVENT_REPEATS_WEEKDAYS);

    case 'weekends':
      return intl.string(t.GUILD_SCHEDULED_EVENT_REPEATS_WEEKENDS);

    case 'weekly':
      return intl.formatToPlainString(t.GUILD_SCHEDULED_EVENT_REPEATS_WEEKLY, { weekday });

    case 'biweekly':
      return intl.formatToPlainString(t.GUILD_SCHEDULED_EVENT_REPEATS_BIWEEKLY, { weekday });

    case 'monthly':
      return intl.formatToPlainString(t.GUILD_SCHEDULED_EVENT_REPEATS_MONTHLY, {
        nth: getWeekOfMonth(start.getDate()),
        weekday,
      });

    case 'yearly':
      return intl.formatToPlainString(t.GUILD_SCHEDULED_EVENT_REPEATS_YEARLY, { date: formatMonthDay(start) });
  }
};
