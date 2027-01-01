import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './polls' };

export default defineMessages({
  CREATE_POLL_DURATION_SELECTION_ARIA_LABEL: 'Poll will be live for {duration}',
  POLL_ANSWER_VOTED_ARIA: 'You voted for this answer',
  POLL_EXPIRED: 'Poll closed',
  POLL_EXPIRY_DAYS_REMAINING: '{days, number}d left',
  POLL_EXPIRY_HOURS_REMAINING: '{hours, number}h left',
  POLL_EXPIRY_MINUTES_REMAINING: '{minutes, plural, =0 {< 1m} other {#m}} left',
  POLL_HIDE_VOTES: 'Go back to vote',
  POLL_NOT_INTERACTIVE: 'View original message to interact',
  POLL_REMOVE_VOTE: 'Remove Vote',
  POLL_SELECT_MULTIPLE_ANSWERS: 'Select one or more answers',
  POLL_SELECT_ONE_ANSWER: 'Select one answer',
  POLL_SHOW_VOTES: 'Show results',
  POLL_SUBMIT_VOTE: 'Vote',
  POLL_VOTES_COUNT: '{count, plural, one {# vote} other {# votes}}',
});
