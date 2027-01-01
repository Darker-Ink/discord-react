import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './threads' };

export default defineMessages({
  CANNOT_JOIN_THREAD: 'Cannot join thread',
  CANNOT_UNARCHIVE_THREAD: 'Cannot reopen thread',
  CANNOT_UNARCHIVE_THREAD_NO_PERMISSION: 'This thread is archived.',
  CREATE_THREAD: 'Create Thread',
  RATE_LIMITED: 'You are being rate limited.',
  REPLY_QUOTE_NO_TEXT_CONTENT: 'Click to see attachment',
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
  TOO_MANY_ANNOUNCEMENT_THREADS_MESSAGE:
    'This server has reached the maximum number of active announcement threads. Free up space by archiving a thread.',
  TOO_MANY_MEMBERS_MESSAGE: 'This thread has reached the maximum possible number of members.',
  TOO_MANY_THREADS_MESSAGE:
    'This server has reached the maximum number of active threads. Free up space by archiving a thread.',
});
