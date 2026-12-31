import {
  GuildScheduledEventRecurrenceRuleFrequency as Frequency,
  type APIGuildScheduledEventRecurrenceRule,
  type APIGuildScheduledEventRecurrenceRuleNWeekday,
  type GuildScheduledEventRecurrenceRuleMonth,
} from 'discord-api-types/v10';
import { DAY, formatMonthDay, formatWeekday } from './dates';

export type RecurrenceRule = APIGuildScheduledEventRecurrenceRule;

export type Repeat = 'none' | 'daily' | 'weekdays' | 'weekends' | 'weekly' | 'biweekly' | 'monthly' | 'yearly';

/** How far into the future events of a series are shown. */
const YEARS_AHEAD = 4;

const NTH = ['first', 'second', 'third', 'fourth', 'fifth'];

const WEEKDAYS = [0, 1, 2, 3, 4];
const WEEKENDS = [5, 6];

/** Discord counts weekdays from Monday, JavaScript from Sunday. */
const fromSunday = (weekday: number) => (weekday + 6) % 7;

const getUtcWeekday = (date: Date) => fromSunday(date.getUTCDay());

const getWeekOfMonth = (day: number) => Math.ceil(day / 7);

/** Rules are in UTC, where the day can be the one before or after. */
const toUtcWeekdays = (weekdays: number[], start: Date) => {
  const shift = start.getUTCDay() - start.getDay();

  return weekdays.map((weekday) => (weekday + shift + 7) % 7);
};

const hasSameItems = (a: number[], b: number[]) => a.length === b.length && a.every((item) => b.includes(item));

export const createRecurrenceRule = (repeat: Repeat, start: Date): RecurrenceRule | null => {
  const base: RecurrenceRule = {
    start: new Date(start).toISOString(),
    end: null,
    frequency: Frequency.Daily,
    interval: 1,
    by_weekday: null,
    by_n_weekday: null,
    by_month: null,
    by_month_day: null,
    by_year_day: null,
    count: null,
  };

  switch (repeat) {
    case 'none':
      return null;

    case 'daily':
      return base;

    case 'weekdays':
      return { ...base, by_weekday: toUtcWeekdays(WEEKDAYS, start) };

    case 'weekends':
      return { ...base, by_weekday: toUtcWeekdays(WEEKENDS, start) };

    case 'weekly':
      return { ...base, frequency: Frequency.Weekly, by_weekday: [getUtcWeekday(start)] };

    case 'biweekly':
      return { ...base, frequency: Frequency.Weekly, interval: 2, by_weekday: [getUtcWeekday(start)] };

    case 'monthly': {
      const nth = {
        n: getWeekOfMonth(start.getUTCDate()),
        day: getUtcWeekday(start),
      } as APIGuildScheduledEventRecurrenceRuleNWeekday;

      return { ...base, frequency: Frequency.Monthly, by_n_weekday: [nth] };
    }

    case 'yearly':
      return {
        ...base,
        frequency: Frequency.Yearly,
        by_month: [(start.getUTCMonth() + 1) as GuildScheduledEventRecurrenceRuleMonth],
        by_month_day: [start.getUTCDate()],
      };
  }
};

export const getRepeat = (rule: RecurrenceRule | null, start: Date): Repeat => {
  switch (rule?.frequency) {
    case Frequency.Weekly:
      return rule.interval === 2 ? 'biweekly' : 'weekly';

    case Frequency.Monthly:
      return 'monthly';

    case Frequency.Yearly:
      return 'yearly';

    case Frequency.Daily: {
      const weekdays = rule.by_weekday ?? [];

      if (weekdays.length === 0) {
        return 'daily';
      }

      return hasSameItems(weekdays, toUtcWeekdays(WEEKENDS, start)) ? 'weekends' : 'weekdays';
    }

    default:
      return 'none';
  }
};

/** What to pick from for an event that starts at this time. */
export const getRepeatOptions = (start: Date, current: Repeat) => {
  const weekday = formatWeekday(start);
  const isWeekend = WEEKENDS.includes(fromSunday(start.getDay()));

  const options: [Repeat, string][] = [
    ['none', 'Does not repeat'],
    ['weekly', `Weekly on ${weekday}`],
    ['biweekly', `Every other ${weekday}`],
    ['monthly', `Monthly on the ${NTH[getWeekOfMonth(start.getDate()) - 1]} ${weekday}`],
    ['yearly', `Annually on ${formatMonthDay(start)}`],
    ['daily', 'Every day'],
  ];

  if (!isWeekend) {
    options.push(['weekdays', 'Every weekday (Monday to Friday)']);
  }

  // Only Discord's staff can pick this one, but it has to show for events that have it.
  if (current === 'weekends') {
    options.push(['weekends', 'Every weekend (Saturday and Sunday)']);
  }

  return options.map(([value, label]) => ({ id: value, value, label }));
};

export const describeRepeat = (rule: RecurrenceRule, start: Date) => {
  const weekday = formatWeekday(start);

  switch (getRepeat(rule, start)) {
    case 'none':
      return null;

    case 'daily':
      return 'Repeats every day';

    case 'weekdays':
      return 'Repeats every weekday (Monday to Friday)';

    case 'weekends':
      return 'Repeats every weekend (Saturday and Sunday)';

    case 'weekly':
      return `Repeats every ${weekday}`;

    case 'biweekly':
      return `Repeats every other ${weekday}`;

    case 'monthly':
      return `Repeats monthly on the ${NTH[getWeekOfMonth(start.getDate()) - 1]} ${weekday}`;

    case 'yearly':
      return `Repeats every ${formatMonthDay(start)}`;
  }
};

const getWeek = (date: Date) => Math.floor((Math.floor(date.getTime() / DAY) - getUtcWeekday(date)) / 7);

const getMonth = (date: Date) => date.getUTCFullYear() * 12 + date.getUTCMonth();

const matchesRule = (rule: RecurrenceRule, start: Date, date: Date) => {
  const weekday = getUtcWeekday(date);
  const isOnInterval = (difference: number) => difference % rule.interval === 0;

  switch (rule.frequency) {
    case Frequency.Daily:
      return rule.by_weekday?.length
        ? rule.by_weekday.includes(weekday)
        : isOnInterval(Math.round((date.getTime() - start.getTime()) / DAY));

    case Frequency.Weekly:
      return (
        (rule.by_weekday ?? [getUtcWeekday(start)]).includes(weekday) && isOnInterval(getWeek(date) - getWeek(start))
      );

    case Frequency.Monthly:
      return (
        isOnInterval(getMonth(date) - getMonth(start)) &&
        !!rule.by_n_weekday?.some(({ n, day }) => day === weekday && n === getWeekOfMonth(date.getUTCDate()))
      );

    case Frequency.Yearly:
      return date.getUTCMonth() === start.getUTCMonth() && date.getUTCDate() === start.getUTCDate();
  }
};

/** The dates of a series after this one, up to four years from now. */
export const getOccurrences = (rule: RecurrenceRule, after: Date, count: number) => {
  const start = new Date(rule.start);
  const last = new Date();

  last.setFullYear(last.getFullYear() + YEARS_AHEAD);

  if (rule.end && new Date(rule.end) < last) {
    last.setTime(Date.parse(rule.end));
  }

  const daysToSkip = Math.max(0, Math.floor((after.getTime() - start.getTime()) / DAY));
  const occurrences: Date[] = [];

  for (
    let time = start.getTime() + daysToSkip * DAY;
    time <= last.getTime() && occurrences.length < count;
    time += DAY
  ) {
    const date = new Date(time);

    if (date >= after && matchesRule(rule, start, date)) {
      occurrences.push(date);
    }
  }

  return occurrences;
};
