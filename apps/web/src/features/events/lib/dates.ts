import { intl } from '@discord-react/intl';
import { formatCalendarTime, formatDate } from 'discord-mana';

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const dayDifference = (a: Date, b: Date) => Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / DAY);

export const isSameDay = (a: Date, b: Date) => dayDifference(a, b) === 0;

export const addHours = (date: Date, hours: number) => new Date(date.getTime() + hours * HOUR);

/** 6:00 PM */
export const formatTime = (date: Date) => formatDate(date, 'LT');

/** Thursday */
export const formatWeekday = (date: Date) => intl.data.formatDate(date, { weekday: 'long' });

/** Dec 31 */
export const formatMonthDay = (date: Date) => intl.data.formatDate(date, { month: 'short', day: '2-digit' });

/** Thu Dec 31st · 6:00 PM, with the year when it's another one. */
const formatLongDate = (date: Date, now: Date) => {
  return formatDate(date, date.getFullYear() === now.getFullYear() ? 'ddd MMM Do · LT' : 'ddd MMM Do, YYYY · LT');
};

/** Like the long date, but says today or tomorrow when it is. */
export const formatEventDate = (date: Date, now: Date) => {
  return [0, 1].includes(dayDifference(date, now)) ? formatCalendarTime(date) : formatLongDate(date, now);
};
