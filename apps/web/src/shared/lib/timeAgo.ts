const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60 * 1000],
  ['month', 30 * 24 * 60 * 60 * 1000],
  ['day', 24 * 60 * 60 * 1000],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
];

const formatter = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

/** "3 days ago" */
export const timeAgo = (date: Date | number | string) => {
  const elapsed = Date.now() - new Date(date).getTime();
  const [unit, length] = UNITS.find(([, milliseconds]) => elapsed >= milliseconds) ?? ['minute', 60 * 1000];

  return formatter.format(-Math.floor(elapsed / length), unit);
};
