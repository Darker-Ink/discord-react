import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './message-requests' };

export default defineMessages({
  MESSAGE_REQUESTS: 'Message Requests',
  MESSAGE_REQUESTS_BLOCKED_MESSAGE: 'Message is from a blocked user.',
  MESSAGE_REQUESTS_CHANNEL_SIDEBAR_HAM_BUTTON: 'Mark as Not Spam',
  MESSAGE_REQUESTS_CHANNEL_SIDEBAR_HAM_HEADER:
    'Was this message spam? Let us know and help improve Discord’s spam filtering.',
  MESSAGE_REQUESTS_DELETED_MESSAGE: 'The last message was deleted.',
  MESSAGE_REQUESTS_EMPTY_STATE_BODY: "There are no pending message requests. Here's Wumpus for now.",
  MESSAGE_REQUESTS_ERROR_LOADING_PREVIEW: 'Error loading message preview.',
  MESSAGE_REQUESTS_IGNORED_MESSAGE: 'Message is from an ignored user.',
  MESSAGE_REQUESTS_PAGE_TITLE_WITH_COUNT: 'Pending Requests — {count}',
  MESSAGE_REQUESTS_REQUESTS_TAB_TITLE: 'Requests',
  MESSAGE_REQUESTS_SPAM_ACCEPT: 'Accept DM',
  MESSAGE_REQUESTS_SPAM_EMPTY_STATE_BODY: "There are no spam requests. Here's Wumpus for now.",
  MESSAGE_REQUESTS_SPAM_ERROR_ALERT_TITLE:
    'Uh oh! Something went wrong while updating this spam message. Please wait a moment and try again.',
  MESSAGE_REQUESTS_SPAM_HEADER: 'Spam - {count}',
  MESSAGE_REQUESTS_SPAM_TAB_TITLE: 'Spam',
  MESSAGE_REQUESTS_SPAM_TAB_TITLE_WITH_COUNT: 'Spam ({count})',
  MESSAGE_REQUEST_ACCEPT: 'Accept DM',
  MESSAGE_REQUEST_IGNORE: 'Ignore',
  MESSAGE_REQUEST_REQUEST_ERROR_ALERT_TITLE:
    'Uh oh! Something went wrong while updating this message request. Please wait a moment and try again.',
  NO_MUTUAL_GUILDS: 'No servers in common',
  REPORT_SPAM: 'Report Spam',
});
