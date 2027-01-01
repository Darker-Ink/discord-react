import { intl, t } from '@discord-react/intl';
import type { PollI18n } from 'discord-mana';

export const createPollText = (): PollI18n => ({
  CLOSED: intl.string(t.POLL_EXPIRED),
  DAYS_LEFT: (days) => intl.formatToPlainString(t.POLL_EXPIRY_DAYS_REMAINING, { days }),
  HOURS_LEFT: (hours) => intl.formatToPlainString(t.POLL_EXPIRY_HOURS_REMAINING, { hours }),
  MINUTES_LEFT: (minutes) => intl.formatToPlainString(t.POLL_EXPIRY_MINUTES_REMAINING, { minutes }),
  VOTES: (count) => intl.formatToPlainString(t.POLL_VOTES_COUNT, { count }),
  VOTED_FOR_ANSWER: intl.string(t.POLL_ANSWER_VOTED_ARIA),
  SELECT_ONE_ANSWER: intl.string(t.POLL_SELECT_ONE_ANSWER),
  SELECT_MULTIPLE_ANSWERS: intl.string(t.POLL_SELECT_MULTIPLE_ANSWERS),
  VOTE: intl.string(t.POLL_SUBMIT_VOTE),
  REMOVE_VOTE: intl.string(t.POLL_REMOVE_VOTE),
  SHOW_RESULTS: intl.string(t.POLL_SHOW_VOTES),
  HIDE_RESULTS: intl.string(t.POLL_HIDE_VOTES),
  NOT_INTERACTIVE: intl.string(t.POLL_NOT_INTERACTIVE),
});
