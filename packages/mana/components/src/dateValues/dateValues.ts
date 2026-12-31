import { CalendarDate } from '@internationalized/date';
import moment from 'moment';
import type { DateValue } from 'react-aria-components';

// For apps that keep a plain `Date`, since DatePicker and TimeInput each want their own kind.

/** The day of a date in local time, for DatePicker. */
export const toDateValue = (date: Date) => new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());

/** Moves a date to the day picked in DatePicker and keeps its time. */
export const withDateValue = (date: Date, { year, month, day }: DateValue) => {
  const moved = new Date(date);

  moved.setFullYear(year, month - 1, day);

  return moved;
};

/** For TimeInput. */
export const toMoment = (date: Date) => moment(date);
