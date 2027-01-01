import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './users' };

export default defineMessages({
  BLOCKED_USER_SUCCESS_TOAST: '{username} blocked',
  CUSTOM_STATUS_CLEAR_AFTER: 'Clear after',
  CUSTOM_STATUS_CLEAR_AFTER_TOMORROW_AT_TIME: 'tomorrow at {time}',
  CUSTOM_STATUS_CLEAR_AFTER_VALUE: 'Clear after, {value}',
  CUSTOM_STATUS_CLEAR_AT_TIME: 'Clear at {time}',
  CUSTOM_STATUS_CLEAR_TOMORROW_AT_TIME: 'Clear tomorrow at {time}',
  CUSTOM_STATUS_DONT_CLEAR: "Don't clear",
  CUSTOM_STATUS_EMOJI_BUTTON_NO_EMOJI_A11Y_LABEL: 'Status emoji: not set',
  CUSTOM_STATUS_EMOJI_BUTTON_SELECTED_EMOJI_A11Y_LABEL: 'Status emoji: {currentValue}',
  CUSTOM_STATUS_HOURS: '{hours, plural, one {# hour} other {# hours}}',
  CUSTOM_STATUS_LABEL_STATUS: 'Status',
  CUSTOM_STATUS_MINUTES: '{minutes, plural, one {# minute} other {# minutes}}',
  CUSTOM_STATUS_PREVIEW_A11Y_LABEL:
    'A profile card with your avatar, username, and a thought bubble displaying your status: {emoji} {text}',
  CUSTOM_STATUS_PREVIEW_EXAMPLE_A11Y_LABEL:
    'Example showing a profile card with your avatar, username, and a status bubble displaying: {placeholder}',
  CUSTOM_STATUS_SET_YOUR_STATUS: 'Set your status',
  CUSTOM_STATUS_WHATS_ON_YOUR_MIND: "What's on your mind?",
  EXAMPLE: 'Example',
  IGNORED_USER_SUCCESS_TOAST: '{username} ignored',
  MAXIMUM_LENGTH: 'Maximum {maxLength} characters.',
  SELF_REMEDIATION_ERROR_GENERIC_TOAST: 'Something went wrong! Please try again later.',
  UNBLOCKED_USER_SUCCESS_TOAST: '{username} unblocked',
  UNIGNORED_USER_SUCCESS_TOAST: '{username} unignored',
});
