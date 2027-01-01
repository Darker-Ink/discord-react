import moment from 'moment';
import { formatDate } from './formatDate';

const DAY = 864e5;

// Days in local time, so "today" changes at midnight.
const getLocalDay = (date: Date) => Math.floor((date.getTime() - date.getTimezoneOffset() * 6e4) / DAY);

const getDaysFromNow = (date: Date) => getLocalDay(date) - getLocalDay(new Date());

type CalendarDay = 'lastDay' | 'sameDay' | 'nextDay' | 'nextWeek' | 'lastWeek' | 'sameElse';

const formatDay = (date: Date, day: CalendarDay, hasSeconds = false) => {
  const format = moment.localeData().calendar(day, moment(date), moment());

  return formatDate(date, hasSeconds ? format.replace('LT', 'LTS') : format);
};

interface CalendarTimeOptions {
  /** Leaves out "Today at". */
  timeOnlyToday?: boolean;

  hasSeconds?: boolean;
}

/** "Today at 4:20 PM", "Yesterday at …", "Tomorrow at …", otherwise the short date (and the time when it's past). */
export const formatCalendarTime = (
  date: Date,
  { timeOnlyToday = false, hasSeconds = false }: CalendarTimeOptions = {},
) => {
  const days = getDaysFromNow(date);
  const time = hasSeconds ? 'LTS' : 'LT';

  if (days < -1) {
    return formatDate(date, `L ${time}`);
  }

  if (days === -1) {
    return formatDay(date, 'lastDay', hasSeconds);
  }

  if (days === 0) {
    return timeOnlyToday ? formatDate(date, time) : formatDay(date, 'sameDay', hasSeconds);
  }

  return formatDay(date, days === 1 ? 'nextDay' : 'sameElse', hasSeconds);
};

/** The time today, "Yesterday at …", the weekday in the last week, otherwise the short date. */
export const formatRecentDate = (date: Date) => {
  const days = getDaysFromNow(date);

  if (days === 0) {
    return formatDate(date, 'LT');
  }

  if (days === -1) {
    return formatDay(date, 'lastDay');
  }

  return formatDate(date, days > -7 ? 'dddd' : 'L');
};

/** Like `formatCalendarTime`, but with the weekday for a week before and after today: "Saturday at 4:20 PM". */
export const formatWeekdayTime = (date: Date) => {
  return formatDay(date, moment.calendarFormat(moment(date), moment().startOf('day')) as CalendarDay);
};
