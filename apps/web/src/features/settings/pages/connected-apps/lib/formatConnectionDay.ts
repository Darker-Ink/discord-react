import { intl } from '@discord/i18n';

/** Undefined when the service didn't say it, or not as a date. */
export const formatConnectionDay = (date: string | undefined) => {
  const day = new Date(date ?? '');

  return Number.isNaN(day.getTime())
    ? undefined
    : intl.data.formatDate(day, { month: 'short', day: 'numeric', year: 'numeric' });
};
