import { formatFromNow } from 'discord-mana';

/** "a few seconds ago", "an hour ago" or "3 days ago". */
export const timeAgo = (date: Date | number | string) => formatFromNow(new Date(date));
