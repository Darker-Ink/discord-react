import { SecondsIn } from '@discord/core';
import { t } from '@discord/i18n';

/** How much of someone's message history a ban can delete, in seconds. */
export const DELETE_MESSAGE_OPTIONS = [
  { id: 'none', value: 0, label: t.DELETE_MESSAGE_HISTORY_OPTION_NONE },
  { id: '1-hour', value: SecondsIn.Hour, label: t.DELETE_MESSAGE_HISTORY_OPTION_1HR },
  { id: '6-hours', value: 6 * SecondsIn.Hour, label: t.DELETE_MESSAGE_HISTORY_OPTION_6HR },
  { id: '12-hours', value: 12 * SecondsIn.Hour, label: t.DELETE_MESSAGE_HISTORY_OPTION_12HR },
  { id: '24-hours', value: SecondsIn.Day, label: t.DELETE_MESSAGE_HISTORY_OPTION_24HR },
  { id: '3-days', value: 3 * SecondsIn.Day, label: t.DELETE_MESSAGE_HISTORY_OPTION_3D },
  { id: '7-days', value: 7 * SecondsIn.Day, label: t.DELETE_MESSAGE_HISTORY_OPTION_7D },
];

export const DEFAULT_DELETE_MESSAGES = SecondsIn.Hour;
