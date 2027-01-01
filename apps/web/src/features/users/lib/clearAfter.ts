import { intl, t } from '@discord-react/intl';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

/** In milliseconds. `day` lasts until the same time tomorrow, and `never` keeps the status. */
export type ClearAfter = number | 'day' | 'never';

/** From the longest to the shortest. */
export const CLEAR_AFTER_OPTIONS: ClearAfter[] = ['day', 4 * HOUR, HOUR, 30 * MINUTE, 'never'];

const isSameDay = (time: number, other: number) => new Date(time).toDateString() === new Date(other).toDateString();

const formatTime = (time: number) => intl.data.formatTime(time, { format: 'short' });

export const getExpiry = (option: ClearAfter) => {
  if (option === 'never') {
    return null;
  }

  if (option !== 'day') {
    return Date.now() + option;
  }

  const tomorrow = new Date();

  return tomorrow.setDate(tomorrow.getDate() + 1);
};

const describeDuration = (option: number) => {
  return option < HOUR
    ? intl.formatToPlainString(t.CUSTOM_STATUS_MINUTES, { minutes: option / MINUTE })
    : intl.formatToPlainString(t.CUSTOM_STATUS_HOURS, { hours: option / HOUR });
};

/** "4 hours (8:30 PM)" */
export const describeOption = (option: ClearAfter) => {
  const expiresAt = getExpiry(option);

  if (expiresAt === null) {
    return intl.string(t.CUSTOM_STATUS_DONT_CLEAR);
  }

  const time = formatTime(expiresAt);

  const when = isSameDay(expiresAt, Date.now())
    ? time
    : intl.formatToPlainString(t.CUSTOM_STATUS_CLEAR_AFTER_TOMORROW_AT_TIME, { time });

  return `${describeDuration(option === 'day' ? 24 * HOUR : Number(option))} (${when})`;
};

/** "Clear at 8:30 PM" */
export const describeExpiry = (option: ClearAfter) => {
  const expiresAt = getExpiry(option);

  if (expiresAt === null) {
    return intl.string(t.CUSTOM_STATUS_DONT_CLEAR);
  }

  const time = formatTime(expiresAt);

  return isSameDay(expiresAt, Date.now())
    ? intl.formatToPlainString(t.CUSTOM_STATUS_CLEAR_AT_TIME, { time })
    : intl.formatToPlainString(t.CUSTOM_STATUS_CLEAR_TOMORROW_AT_TIME, { time });
};

/** The shortest option that lasts as long as what's left of the status that's set now. */
export const findOption = (expiresAt: number | null | undefined): ClearAfter => {
  if (expiresAt === null) {
    return 'never';
  }

  if (expiresAt === undefined || !isSameDay(expiresAt, Date.now())) {
    return 'day';
  }

  const timeLeft = expiresAt - Date.now();

  return CLEAR_AFTER_OPTIONS.findLast((option) => typeof option === 'number' && timeLeft <= option) ?? 'day';
};
