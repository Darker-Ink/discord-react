export type DatePart = 'year' | 'month' | 'day';

/** Null for what isn't chosen yet. Months start at 1. */
export type DateOfBirth = Record<DatePart, number | null>;

export const EMPTY_DATE: DateOfBirth = { year: null, month: null, day: null };

export const isComplete = (date: DateOfBirth) => Object.values(date).every((part) => part !== null);

/** `2000-12-31`, or null when it isn't complete or doesn't exist, like February 30. */
export const formatDate = ({ year, month, day }: DateOfBirth) => {
  if (year === null || month === null || day === null) {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCDate() === day ? date.toISOString().slice(0, 10) : null;
};
