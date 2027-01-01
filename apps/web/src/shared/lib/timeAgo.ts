const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30.4 * DAY;
const YEAR = 365 * DAY;

/** When a unit takes over from the one before it, in seconds. Each starts with a single one. */
const UNITS = [
  { name: 'year', article: 'a', length: YEAR, from: 320 * DAY, pluralFrom: 548 * DAY },
  { name: 'month', article: 'a', length: MONTH, from: 26 * DAY, pluralFrom: 46 * DAY },
  { name: 'day', article: 'a', length: DAY, from: 22 * HOUR, pluralFrom: 36 * HOUR },
  { name: 'hour', article: 'an', length: HOUR, from: 45 * MINUTE, pluralFrom: 90 * MINUTE },
  { name: 'minute', article: 'a', length: MINUTE, from: 45, pluralFrom: 90 },
];

/** "a few seconds ago", "an hour ago" or "3 days ago". */
export const timeAgo = (date: Date | number | string) => {
  const elapsed = (Date.now() - new Date(date).getTime()) / 1000;
  const unit = UNITS.find(({ from }) => elapsed >= from);

  if (!unit) {
    return 'a few seconds ago';
  }

  const { name, article, length, pluralFrom } = unit;

  return elapsed < pluralFrom ? `${article} ${name} ago` : `${Math.round(elapsed / length)} ${name}s ago`;
};
