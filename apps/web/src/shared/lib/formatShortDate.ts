const DAY = 24 * 60 * 60 * 1000;

const time = new Intl.DateTimeFormat('en-US', { timeStyle: 'short' });
const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' });
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'short' });

const startOfDay = (value: Date | number) => new Date(value).setHours(0, 0, 0, 0);

/** "7:00 PM" for today, then "Yesterday at 7:00 PM", "Monday" for this week and "12/24/26" for what's older. */
export const formatShortDate = (value: Date | number) => {
  // Days with a clock change are an hour shorter or longer.
  const daysAgo = Math.round((startOfDay(Date.now()) - startOfDay(value)) / DAY);

  if (daysAgo === 0) {
    return time.format(value);
  }

  if (daysAgo === 1) {
    return `Yesterday at ${time.format(value)}`;
  }

  return daysAgo < 7 ? weekday.format(value) : date.format(value);
};
