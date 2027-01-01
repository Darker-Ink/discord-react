import { intl, t } from '@discord/i18n';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const MIN_DELAY = 10 * MINUTE;
const MAX_DELAY = 8 * DAY;

/** How long after it was first scheduled a message can still be moved to. */
const MAX_AGE = 30 * DAY;

const DISCORD_EPOCH = 1_420_070_400_000n;

const getCreatedAt = (id: string) => Number((BigInt(id) >> 22n) + DISCORD_EPOCH);

export const getEarliestSchedule = () => new Date(Date.now() + MIN_DELAY);

/** Pass the id when it's about a message that's already scheduled. */
export const getLatestSchedule = (scheduledMessageId?: string) => {
  const latest = Date.now() + MAX_DELAY;

  return new Date(scheduledMessageId ? Math.min(latest, getCreatedAt(scheduledMessageId) + MAX_AGE) : latest);
};

/** The next full hour that's far enough away. */
export const getSuggestedSchedule = () => {
  const earliest = getEarliestSchedule();

  return new Date(Math.ceil(earliest.getTime() / HOUR) * HOUR);
};

export const getScheduleError = (date: Date, scheduledMessageId?: string) => {
  if (date < getEarliestSchedule()) {
    return intl.string(t.SCHEDULED_MESSAGES_TIME_TOO_SOON);
  }

  return date > getLatestSchedule(scheduledMessageId) ? intl.string(t.SCHEDULED_MESSAGES_TIME_TOO_FAR) : undefined;
};
