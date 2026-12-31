const HOUR = 60 * 60;
const DAY = 24 * HOUR;

/** How much of someone's message history a ban can delete, in seconds. */
export const DELETE_MESSAGE_OPTIONS = [
  { id: 'none', value: 0, label: "Don't Delete Any" },
  { id: '1-hour', value: HOUR, label: 'Previous Hour' },
  { id: '6-hours', value: 6 * HOUR, label: 'Previous 6 Hours' },
  { id: '12-hours', value: 12 * HOUR, label: 'Previous 12 Hours' },
  { id: '24-hours', value: DAY, label: 'Previous 24 Hours' },
  { id: '3-days', value: 3 * DAY, label: 'Previous 3 Days' },
  { id: '7-days', value: 7 * DAY, label: 'Previous 7 Days' },
];

export const DEFAULT_DELETE_MESSAGES = HOUR;
