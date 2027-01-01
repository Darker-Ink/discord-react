import { createContext, useContext } from 'react';

// Strings polls render, in the client's en-US wording. Apps can provide translations through PollI18nContext.
export const DEFAULT_POLL_I18N = {
  CLOSED: 'Poll closed',
  DAYS_LEFT: (days: number) => `${days}d left`,
  HOURS_LEFT: (hours: number) => `${hours}h left`,
  MINUTES_LEFT: (minutes: number) => `${minutes === 0 ? '< 1' : minutes}m left`,
  VOTES: (count: number) => `${count} ${count === 1 ? 'vote' : 'votes'}`,
  VOTED_FOR_ANSWER: 'You voted for this answer',
  SELECT_ONE_ANSWER: 'Select one answer',
  SELECT_MULTIPLE_ANSWERS: 'Select one or more answers',
  VOTE: 'Vote',
  REMOVE_VOTE: 'Remove Vote',
  SHOW_RESULTS: 'Show results',
  HIDE_RESULTS: 'Go back to vote',
  NOT_INTERACTIVE: 'View original message to interact',
};

export type PollI18n = typeof DEFAULT_POLL_I18N;

export const PollI18nContext = createContext<PollI18n>(DEFAULT_POLL_I18N);

PollI18nContext.displayName = 'PollI18nContext';

export const usePollI18n = () => useContext(PollI18nContext);
