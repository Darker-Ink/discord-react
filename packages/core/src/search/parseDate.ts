import type { SearchWords } from './searchWords';

/** When it starts and ends, in milliseconds. */
export interface DateRange {
  start: number;
  end: number;
}

const DATE = /^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/;

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];
const MONTHS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

// Days and months that are too big go on in the next month or year.
const toRange = (
  start: [year: number, month: number, day: number],
  end: [year: number, month: number, day: number],
) => ({
  start: new Date(...start).getTime(),
  end: new Date(...end).getTime(),
});

const toDay = (year: number, month: number, day: number) => toRange([year, month, day], [year, month, day + 1]);
const toMonth = (year: number, month: number) => toRange([year, month, 1], [year, month + 1, 1]);
const toYear = (year: number) => toRange([year, 0, 1], [year + 1, 0, 1]);

const findName = (text: string, dates: Date[], format: Intl.DateTimeFormat) => {
  return dates.findIndex((date) => format.format(date).toLowerCase() === text);
};

const parseNumbers = ([year = 0, month, day]: number[]) => {
  if (month === undefined) {
    return toYear(year);
  }

  // There's no month 13 or February 30.
  const isReal = new Date(year, month - 1, day ?? 1).getMonth() === month - 1;

  if (!isReal || day === 0) {
    return undefined;
  }

  return day === undefined ? toMonth(year, month - 1) : toDay(year, month - 1, day);
};

/** A day, month or year, like `2026-12-31`, `2026-12`, `yesterday`, `monday` or `march`. */
export const parseDate = (text: string, words: SearchWords, locale?: string): DateRange | undefined => {
  const today = new Date();
  const [year, month, day] = [today.getFullYear(), today.getMonth(), today.getDate()];
  const weekStart = day - today.getDay();
  const value = text.toLowerCase();

  switch (value) {
    case words.days.today:
      return toDay(year, month, day);

    case words.days.yesterday:
      return toDay(year, month, day - 1);

    case words.days.week:
      return toRange([year, month, weekStart], [year, month, weekStart + 7]);

    case words.days.month:
      return toMonth(year, month);

    case words.days.year:
      return toYear(year);
  }

  const numbers = DATE.exec(value)?.slice(1).filter(Boolean).map(Number);

  if (numbers) {
    return parseNumbers(numbers);
  }

  const weekday = findName(
    value,
    WEEKDAYS.map((index) => new Date(year, month, weekStart + index)),
    new Intl.DateTimeFormat(locale, { weekday: 'long' }),
  );

  if (weekday !== -1) {
    return toDay(year, month, weekStart + weekday);
  }

  const namedMonth = findName(
    value,
    MONTHS.map((index) => new Date(year, index)),
    new Intl.DateTimeFormat(locale, { month: 'long' }),
  );

  return namedMonth === -1 ? undefined : toMonth(year, namedMonth);
};
