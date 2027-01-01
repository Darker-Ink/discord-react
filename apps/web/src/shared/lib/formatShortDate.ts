import { formatRecentDate } from 'discord-mana';

/** "7:00 PM" for today, then "Yesterday at 7:00 PM", "Monday" for this week and "12/24/26" for what's older. */
export const formatShortDate = (value: Date | number) => formatRecentDate(new Date(value));
