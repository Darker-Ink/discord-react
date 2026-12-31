const LOCALE = 'en-US';

const ORDINALS = { one: 'st', two: 'nd', few: 'rd', other: 'th', zero: 'th', many: 'th' };
const ordinalRules = new Intl.PluralRules(LOCALE, { type: 'ordinal' });

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

const format = (date: Date, options: Intl.DateTimeFormatOptions) => date.toLocaleString(LOCALE, options);

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const dayDifference = (a: Date, b: Date) => Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / DAY);

export const isSameDay = (a: Date, b: Date) => dayDifference(a, b) === 0;

export const addHours = (date: Date, hours: number) => new Date(date.getTime() + hours * HOUR);

/** 6:00 PM */
export const formatTime = (date: Date) => format(date, { timeStyle: 'short' });

/** Thursday */
export const formatWeekday = (date: Date) => format(date, { weekday: 'long' });

/** Dec 31 */
export const formatMonthDay = (date: Date) => format(date, { month: 'short', day: '2-digit' });

/** Thu Dec 31st · 6:00 PM, with the year when it's another one. */
const formatLongDate = (date: Date, now: Date) => {
  const day = date.getDate();
  const weekday = format(date, { weekday: 'short' });
  const month = format(date, { month: 'short' });
  const year = date.getFullYear() === now.getFullYear() ? '' : `, ${date.getFullYear()}`;

  return `${weekday} ${month} ${day}${ORDINALS[ordinalRules.select(day)]}${year} · ${formatTime(date)}`;
};

/** Like the long date, but says today or tomorrow when it is. */
export const formatEventDate = (date: Date, now: Date) => {
  switch (dayDifference(date, now)) {
    case 0:
      return `Today at ${formatTime(date)}`;

    case 1:
      return `Tomorrow at ${formatTime(date)}`;

    default:
      return formatLongDate(date, now);
  }
};
