import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './message-modals' };

export default defineMessages({
  MESSAGE_FORWARD_SUCCESS: 'Message forwarded!',
  MESSAGE_REMINDERS_CREATE_SUCCESS: 'Reminder added.',
  MESSAGE_REMINDERS_SET_CUSTOM: 'Set Custom Reminder',
  PIN_MESSAGE_TOO_MANY_BODY:
    'Discord is unable to pin that message. You may have hit the limit of {maxPins} pins in channel #{channelName}.',
  PIN_MESSAGE_TOO_MANY_BODY_PRIVATE_CHANNEL:
    'Discord is unable to pin that message. You may have hit the limit of {maxPins} pins in this channel.',
  PIN_MESSAGE_TOO_MANY_TITLE: 'The Pin Broke',
  PUBLISH_FOLLOWED_NEWS_BODY:
    'This message will be sent to all servers following this channel. You can edit or delete this message later, and it will update correspondingly in each following server.',
  PUBLISH_FOLLOWED_NEWS_BODY_REACH:
    'This message will be sent to **{numGuildsFollowing, plural, one {# server} other {# servers}}** following this channel. You can edit or delete this message later, and it will update correspondingly in each following server.',
  PUBLISH_FOLLOWED_NEWS_BODY_SETTINGS_INSIGHTS: 'Announcement stats can be found in [Server Insights.](onClick)',
  PUBLISH_FOLLOWED_NEWS_FAIL_BODY:
    "You've reached your 10 published messages per-hour limit. But we love the enthusiasm, so please try again in {retryAfter, plural, one {# minute} other {# minutes}}.",
  PUBLISH_FOLLOWED_NEWS_FAIL_TITLE: 'Uh-oh, a pop up box.',
  PUBLISH_FOLLOWED_NEWS_GENERIC_BODY: 'Sorry, something went wrong.',
  TRY_AGAIN: 'Try Again',
  UNPIN_MESSAGE_FAILED_BODY: 'Discord failed to unpin that message for some reason. Sorry about that.',
  UNPIN_MESSAGE_FAILED_TITLE: 'The Pin Is Stuck!',
});
