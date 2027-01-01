import { createTextHook, intl } from '@discord-react/intl';
import type { DatePart } from '@/features/auth/lib/dateOfBirth';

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

const createParts = () => {
  const monthNames = new Intl.DateTimeFormat(intl.currentLocale, { month: 'long', timeZone: 'UTC' });

  const options: Record<DatePart, ReturnType<typeof createOptions>> = {
    year: createOptions(YEARS, (index) => new Date().getFullYear() - index),

    month: createOptions(
      12,
      (index) => index + 1,
      (month) => monthNames.format(Date.UTC(2000, month - 1)),
    ),

    day: createOptions(31, (index) => index + 1),
  };

  const isDatePart = (type: string): type is DatePart => type in options;

  const order = new Intl.DateTimeFormat(intl.currentLocale)
    .formatToParts()
    .map(({ type }) => type)
    .filter(isDatePart);

  return { options, order };
};

/** What can be picked for a date, and in which order people write it in the current language. */
export const useDateParts = createTextHook(createParts);
