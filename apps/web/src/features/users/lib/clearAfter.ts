const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const formatClock = (time: number) => new Date(time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

const isToday = (time: number) => new Date(time).toDateString() === new Date().toDateString();

export interface ClearAfterOption {
  id: string;
  label: string;

  /** Null keeps the status. */
  duration: number | null;
}

export const DEFAULT_CLEAR_AFTER: ClearAfterOption = { id: '24-hours', label: '24 hours', duration: 24 * HOUR };

const DONT_CLEAR: ClearAfterOption = { id: 'never', label: "Don't clear", duration: null };

/** From the longest to the shortest. */
export const CLEAR_AFTER_OPTIONS: ClearAfterOption[] = [
  DEFAULT_CLEAR_AFTER,
  { id: '4-hours', label: '4 hours', duration: 4 * HOUR },
  { id: '1-hour', label: '1 hour', duration: HOUR },
  { id: '30-minutes', label: '30 minutes', duration: 30 * MINUTE },
  DONT_CLEAR,
];

export const getExpiry = ({ duration }: ClearAfterOption) => (duration === null ? null : Date.now() + duration);

/** "4 hours (8:30 PM)" */
export const describeOption = (option: ClearAfterOption) => {
  const expiresAt = getExpiry(option);

  if (expiresAt === null) {
    return option.label;
  }

  const clock = formatClock(expiresAt);

  return `${option.label} (${isToday(expiresAt) ? clock : `tomorrow at ${clock}`})`;
};

/** "Clear at 8:30 PM" */
export const describeExpiry = (option: ClearAfterOption) => {
  const expiresAt = getExpiry(option);

  if (expiresAt === null) {
    return option.label;
  }

  return `Clear ${isToday(expiresAt) ? '' : 'tomorrow '}at ${formatClock(expiresAt)}`;
};

/** The option closest to what's left of the status that's set now. */
export const findOption = (expiresAt: number | null | undefined) => {
  if (expiresAt === null) {
    return DONT_CLEAR;
  }

  const timeLeft = (expiresAt ?? 0) - Date.now();

  if (timeLeft <= 0) {
    return DEFAULT_CLEAR_AFTER;
  }

  return (
    CLEAR_AFTER_OPTIONS.findLast(({ duration }) => duration !== null && timeLeft <= duration) ?? DEFAULT_CLEAR_AFTER
  );
};
