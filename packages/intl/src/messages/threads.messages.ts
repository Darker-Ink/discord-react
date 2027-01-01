import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './threads' };

export default defineMessages({
  CANNOT_CREATE_THREAD: 'Cannot create thread',
  CANNOT_JOIN_THREAD: 'Cannot join thread',
  CANNOT_UNARCHIVE_THREAD: 'Cannot reopen thread',
  CANNOT_UNARCHIVE_THREAD_NO_PERMISSION: 'This thread is archived.',
  CREATE_THREAD: 'Create Thread',
  CREATE_THREAD_ALERT_BACK_TO_EDITING: 'Back to editing',
  CREATE_THREAD_ALERT_BODY: 'Any changes you made will be lost if you exit now.',
  CREATE_THREAD_ALERT_CTA_EXIT: 'Exit',
  CREATE_THREAD_ALERT_TITLE: 'Are you sure you want to go?',
  FORM_THREAD_NAME_PLACEHOLDER: 'New Thread',
  FORM_THREAD_NAME_REQUIRED_ERROR: 'Thread Name is required',
  FORM_THREAD_PRIVATE_THREAD_DESCRIPTION: 'You can invite new people by @mentioning them.',
  FORM_THREAD_PRIVATE_THREAD_SECTION_LABEL: 'Only people you invite and moderators can see',
  FORM_THREAD_STARTER_MESSAGE_PLACEHOLDER: 'Enter a message to start the conversation!',
  FORM_THREAD_STARTER_MESSAGE_REQUIRED_ERROR: 'Starter Message is required',
  NEW_THREAD: 'New Thread',
  OPEN_IN_FULL_VIEW: 'Open in Full View',
  PINS: 'Pins',
  PRIVATE_THREAD: 'Private Thread',
  RATE_LIMITED: 'You are being rate limited.',
  SEARCH_THREAD_NAMES: 'Search for Thread Name',
  THREADS: 'Threads',
  THREAD_BROWSER_ARCHIVED_HEADER: 'older threads',
  THREAD_BROWSER_EMPTY_STATE_HEADER: 'There are no threads.',
  THREAD_BROWSER_EMPTY_STATE_SUBTEXT_REDESIGN:
    'Stay focused on a conversation with a thread - a temporary text channel.',
  THREAD_BROWSER_JOINED_HEADER: '{count} joined threads',
  THREAD_BROWSER_LAST_ACTIVE_TIME: 'Last active {time}',
  THREAD_BROWSER_NO_RECENT_MESSAGES: 'No recent messages',
  THREAD_BROWSER_OTHER_HEADER: '{count} other active threads',
  THREAD_BROWSER_STARTED_BY: 'Started by $[](authorHook)',
  THREAD_BROWSER_TITLE: 'Threads',
  THREAD_CREATED_A11Y_ANNOUNCEMENT: 'Thread created',
  THREAD_HEADER_BAR_A11Y_LABEL: 'Thread header',
  THREAD_NAME: 'Thread Name',
  THREAD_NAME_OPTIONAL: 'Thread Name (Optional)',
  TOO_MANY_ANNOUNCEMENT_THREADS_MESSAGE:
    'This server has reached the maximum number of active announcement threads. Free up space by archiving a thread.',
  TOO_MANY_MEMBERS_MESSAGE: 'This thread has reached the maximum possible number of members.',
  TOO_MANY_THREADS_MESSAGE:
    'This server has reached the maximum number of active threads. Free up space by archiving a thread.',
});
