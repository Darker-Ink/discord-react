const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** A short time since something happened, like "5m ago". */
export const formatAgo = (date: Date, now = new Date()) => {
  const seconds = Math.max(0, (now.getTime() - date.getTime()) / 1000);

  if (seconds < HOUR) {
    return `${Math.max(1, Math.floor(seconds / MINUTE))}m ago`;
  }

  if (seconds < DAY) {
    return `${Math.floor(seconds / HOUR)}h ago`;
  }

  if (seconds < 30 * DAY) {
    return `${Math.floor(seconds / DAY)}d ago`;
  }

  return seconds < 360 * DAY ? '>30d ago' : '>1y ago';
};
