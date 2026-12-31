export type DatePart = 'year' | 'month' | 'day';

/** Null for what isn't chosen yet. Months start at 1. */
export type DateOfBirth = Record<DatePart, number | null>;

export const EMPTY_DATE: DateOfBirth = { year: null, month: null, day: null };

const YEARS = 101;

const createOptions = (
  count: number,
  getValue: (index: number) => number,
  getLabel: (value: number) => string = String,
) => {
  return Array.from({ length: count }, (_, index) => {
    const value = getValue(index);

    return { id: String(value), value, label: getLabel(value) };
  });
};

const monthNames = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });

export const DATE_OPTIONS: Record<DatePart, ReturnType<typeof createOptions>> = {
  year: createOptions(YEARS, (index) => new Date().getFullYear() - index),

  month: createOptions(
    12,
    (index) => index + 1,
    (month) => monthNames.format(Date.UTC(2000, month - 1)),
  ),

  day: createOptions(31, (index) => index + 1),
};

const isDatePart = (type: string): type is DatePart => type in DATE_OPTIONS;

/** Like people write dates where the user is. */
export const DATE_ORDER = new Intl.DateTimeFormat(navigator.language)
  .formatToParts()
  .map(({ type }) => type)
  .filter(isDatePart);

export const isComplete = (date: DateOfBirth) => Object.values(date).every((part) => part !== null);

/** `2000-12-31`, or null when it isn't complete or doesn't exist, like February 30. */
export const formatDate = ({ year, month, day }: DateOfBirth) => {
  if (year === null || month === null || day === null) {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCDate() === day ? date.toISOString().slice(0, 10) : null;
};
