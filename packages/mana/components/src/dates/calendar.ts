import moment from 'moment';
import { formatDate } from './formatDate';

const DAY = 864e5;

// Days in local time, so "today" changes at midnight.
const getLocalDay = (date: Date) => Math.floor((date.getTime() - date.getTimezoneOffset() * 6e4) / DAY);

const getDaysFromNow = (date: Date) => getLocalDay(date) - getLocalDay(new Date());

type CalendarDay = 'lastDay' | 'sameDay' | 'nextDay' | 'sameElse';

const formatDay = (date: Date, day: CalendarDay) =>
  formatDate(date, moment.localeData().calendar(day, moment(date), moment()));

/** "Today at 4:20 PM", "Yesterday at …", "Tomorrow at …", otherwise the short date (and the time when it's past). */
export const formatCalendarTime = (date: Date, { timeOnlyToday = false } = {}) => {
  const days = getDaysFromNow(date);

  if (days < -1) {
    return formatDate(date, 'L LT');
  }

  if (days === -1) {
    return formatDay(date, 'lastDay');
  }

  if (days === 0) {
    return timeOnlyToday ? formatDate(date, 'LT') : formatDay(date, 'sameDay');
  }

  return formatDay(date, days === 1 ? 'nextDay' : 'sameElse');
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
