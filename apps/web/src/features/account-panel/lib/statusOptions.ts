const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** What takes a duration, so all but online. */
export const TIMED_STATUSES = [
  { status: 'idle', description: undefined },
  { status: 'dnd', description: 'You will not receive desktop notifications' },
  { status: 'invisible', description: 'You will appear offline' },
] as const;

export const STATUS_DURATIONS = [
  { label: 'For 15 Minutes', duration: 15 * MINUTE },
  { label: 'For 1 Hour', duration: HOUR },
  { label: 'For 8 Hours', duration: 8 * HOUR },
  { label: 'For 24 Hours', duration: DAY },
  { label: 'For 3 Days', duration: 3 * DAY },
  { label: 'Forever', duration: undefined },
];

/** Like "Until 5:30 PM", or null without an end. */
export const formatStatusEnd = (expiresAt: number) => {
  if (expiresAt === 0) {
    return null;
  }

  const end = new Date(expiresAt);
  const time = end.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  if (end.toDateString() === new Date().toDateString()) {
    return `Until ${time}`;
  }

  return `Until ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${time}`;
};
