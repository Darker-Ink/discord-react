import { intl, t } from '@discord-react/intl';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** What takes a duration, so all but online. */
export const TIMED_STATUSES = [
  { status: 'idle', description: undefined },
  { status: 'dnd', description: t.STATUS_DND_HELP_NEW },
  { status: 'invisible', description: t.STATUS_INVISIBLE_HELP_NEW },
] as const;

export const STATUS_DURATIONS = [
  { label: t.MUTE_DURATION_15_MINUTES, duration: 15 * MINUTE },
  { label: t.MUTE_DURATION_1_HOUR, duration: HOUR },
  { label: t.MUTE_DURATION_8_HOURS, duration: 8 * HOUR },
  { label: t.MUTE_DURATION_24_HOURS, duration: DAY },
  { label: t.STATUS_EXPIRY_3_DAYS, duration: 3 * DAY },
  { label: t.DURATION_FOREVER, duration: undefined },
];

const isSameDay = (left: Date, right: Date) => left.toDateString() === right.toDateString();

/** What a message calls the day: "tomorrow", or the date. */
const formatDay = (date: Date) => {
  return isSameDay(date, new Date(Date.now() + DAY))
    ? intl.data.formatRelativeTime(1, 'day', { numeric: 'auto' })
    : intl.data.formatDate(date, { dateStyle: 'short' });
};

/** Like "Until 5:30 PM", or null without an end. */
export const formatStatusEnd = (expiresAt: number) => {
  if (expiresAt === 0) {
    return null;
  }

  const end = new Date(expiresAt);
  const timeString = intl.data.formatTime(end, { format: 'short' });

  return isSameDay(end, new Date())
    ? intl.formatToPlainString(t.STATUS_UNTIL_NEW_TODAY, { timeString })
    : intl.formatToPlainString(t.STATUS_UNTIL_NEW, { dateString: formatDay(end), timeString });
};
