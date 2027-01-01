import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './message-modals' };

export default defineMessages({
  CREATE_POLL_ADD_ANSWER_BUTTON: 'Add another answer',
  CREATE_POLL_ADD_EMOJI_ARIA: 'Add emoji, answer {answerNumber}',
  CREATE_POLL_ANSWERS_FIELDSET_LABEL: 'Answers',
  CREATE_POLL_ANSWER_INPUT_LABEL: 'Answer {answerNumber}',
  CREATE_POLL_ANSWER_MUST_CONTAIN_TEXT: 'Don’t leave the answer field hanging! Please add some text.',
  CREATE_POLL_ANSWER_PLACEHOLDER: 'Type your answer',
  CREATE_POLL_DURATION_LABEL: 'Duration',
  CREATE_POLL_DURATION_OPTION_LABEL_14_DAYS: '2 weeks',
  CREATE_POLL_DURATION_OPTION_LABEL_3_DAYS: '3 days',
  CREATE_POLL_DURATION_OPTION_LABEL_7_DAYS: '1 week',
  CREATE_POLL_DURATION_OPTION_LABEL_N_HOURS: '{num, plural, one {# hour} other {# hours}}',
  CREATE_POLL_EDIT_EMOJI_ARIA: 'Update emoji, {emojiName}, answer {answerNumber}',
  CREATE_POLL_HEADING: 'Create a Poll',
  CREATE_POLL_MINIMUM_ANSWERS_REQUIRED: 'Oops, you forgot something. Please add at least one answer.',
  CREATE_POLL_MODAL_WARNING_MODAL_TITLE: 'Are you sure?',
  CREATE_POLL_MODAL_WARNING_UNSAVED_CHANGES_BACK_TO_EDITING: 'Back to editing',
  CREATE_POLL_MODAL_WARNING_UNSAVED_CHANGES_BODY:
    'Are you sure you want to exit? Any changes made will be lost if you exit now.',
  CREATE_POLL_MODAL_WARNING_UNSAVED_CHANGES_CTA_EXIT: 'Exit',
  CREATE_POLL_MULTIPLE_ANSWERS: 'Allow Multiple Answers',
  CREATE_POLL_POST: 'Post',
  CREATE_POLL_QUESTION_INPUT_LABEL: 'Question',
  CREATE_POLL_QUESTION_PLACEHOLDER: 'What question do you want to ask?',
  CREATE_POLL_QUESTION_REQUIRED: 'Oops, you forgot something. Please add a question.',
  CREATE_POLL_REMOVE_ANSWER_A11Y: 'Remove answer {answerNumber}',
  CREATE_POLL_REMOVE_EMOJI: 'Remove Emoji',
  CREATE_POLL_REPLACE_EMOJI: 'Replace Emoji',
  CREATE_POLL_UPDATE_EMOJI_MENU_ARIA: 'Update emoji',
  MESSAGE_FORWARD_SUCCESS: 'Message forwarded!',
  MESSAGE_REMINDERS_CREATE_SUCCESS: 'Reminder added.',
  MESSAGE_REMINDERS_SET_CUSTOM: 'Set Custom Reminder',
  PIN_MESSAGE_TOO_MANY_BODY:
    'Discord is unable to pin that message. You may have hit the limit of {maxPins} pins in channel #{channelName}.',
  PIN_MESSAGE_TOO_MANY_BODY_PRIVATE_CHANNEL:
    'Discord is unable to pin that message. You may have hit the limit of {maxPins} pins in this channel.',
  PIN_MESSAGE_TOO_MANY_TITLE: 'The Pin Broke',
  POLL_ANSWER_VOTES_MODAL_TAB_GROUP_LABEL: 'Poll answers',
  POLL_ANSWER_VOTES_MODAL_VOTE_TAB: '{numVotes, plural, one {# vote} other {# votes}} for {option}',
  POLL_END_EARLY_CONFIRMATION_TEXT: 'This will close the poll immediately and reveal the results.',
  POLL_END_EARLY_CONFIRMATION_TITLE: 'End Poll Now?',
  POLL_VOTES_NO_RESULTS_SUBTITLE: 'There are no votes for this answer',
  POLL_VOTES_NO_RESULTS_TITLE: 'Nothing to see here',
  PUBLISH_FOLLOWED_NEWS_BODY:
    'This message will be sent to all servers following this channel. You can edit or delete this message later, and it will update correspondingly in each following server.',
  PUBLISH_FOLLOWED_NEWS_BODY_REACH:
    'This message will be sent to **{numGuildsFollowing, plural, one {# server} other {# servers}}** following this channel. You can edit or delete this message later, and it will update correspondingly in each following server.',
  PUBLISH_FOLLOWED_NEWS_BODY_SETTINGS_INSIGHTS: 'Announcement stats can be found in [Server Insights.](onClick)',
  PUBLISH_FOLLOWED_NEWS_FAIL_BODY:
    "You've reached your 10 published messages per-hour limit. But we love the enthusiasm, so please try again in {retryAfter, plural, one {# minute} other {# minutes}}.",
  PUBLISH_FOLLOWED_NEWS_FAIL_TITLE: 'Uh-oh, a pop up box.',
  PUBLISH_FOLLOWED_NEWS_GENERIC_BODY: 'Sorry, something went wrong.',
  SCHEDULED_MESSAGES_SCHEDULE_POLL: 'Schedule Poll',
  SCHEDULED_MESSAGES_TIMESTAMP_SHORT: 'Scheduling for {timestamp, date, ::MMMMd} at {timestamp, time, short}',
  TRY_AGAIN: 'Try Again',
  UNPIN_MESSAGE_FAILED_BODY: 'Discord failed to unpin that message for some reason. Sorry about that.',
  UNPIN_MESSAGE_FAILED_TITLE: 'The Pin Is Stuck!',
});
