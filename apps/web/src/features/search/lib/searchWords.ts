import type { SearchPlace, SearchWord, SearchWords } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { canFindChannels, canFindPeople } from './searchPlace';

const getNames = (): SearchWords['names'] => ({
  from: [intl.string(t.SEARCH_FILTER_FROM)],
  mentions: [intl.string(t.SEARCH_FILTER_MENTIONS)],
  has: [intl.string(t.SEARCH_FILTER_HAS)],
  before: [intl.string(t.SEARCH_FILTER_BEFORE)],
  during: [intl.string(t.SEARCH_FILTER_DURING), intl.string(t.SEARCH_FILTER_ON)],
  after: [intl.string(t.SEARCH_FILTER_AFTER)],
  in: [intl.string(t.SEARCH_FILTER_IN)],
  pinned: [intl.string(t.SEARCH_FILTER_PINNED)],
  authorType: [intl.string(t.SEARCH_FILTER_AUTHOR_TYPE)],
  linkFrom: [intl.string(t.SEARCH_FILTER_LINK_FROM)],
  fileType: [intl.string(t.SEARCH_FILTER_FILE_TYPE)],
  fileName: [intl.string(t.SEARCH_FILTER_FILE_NAME)],
});

/** In the order of the suggestions. */
const getHas = (): SearchWords['has'] => ({
  image: intl.string(t.SEARCH_ANSWER_HAS_IMAGE),
  video: intl.string(t.SEARCH_ANSWER_HAS_VIDEO),
  link: intl.string(t.SEARCH_ANSWER_HAS_LINK),
  file: intl.string(t.SEARCH_ANSWER_HAS_ATTACHMENT),
  embed: intl.string(t.SEARCH_ANSWER_HAS_EMBED),
  sound: intl.string(t.SEARCH_ANSWER_HAS_SOUND),
  poll: intl.string(t.SEARCH_ANSWER_HAS_POLL),
  sticker: intl.string(t.SEARCH_ANSWER_HAS_STICKER),
  snapshot: intl.string(t.SEARCH_ANSWER_HAS_SNAPSHOT),
});

const getAuthorTypes = (): SearchWords['authorTypes'] => ({
  user: intl.string(t.SEARCH_ANSWER_AUTHOR_TYPE_USER),
  bot: intl.string(t.SEARCH_ANSWER_AUTHOR_TYPE_BOT),
  webhook: intl.string(t.SEARCH_ANSWER_AUTHOR_TYPE_WEBHOOK),
});

/** The words of the user's language. Filters that don't work in the place have no name, so they stay text. */
export const getSearchWords = (place?: SearchPlace): SearchWords => {
  const names = getNames();

  if (place && !canFindChannels(place)) {
    names.in = [];
  }

  if (place && !canFindPeople()) {
    names.from = [];
    names.mentions = [];
  }

  return {
    names,
    has: getHas(),
    authorTypes: getAuthorTypes(),

    days: {
      today: intl.string(t.SEARCH_SHORTCUT_TODAY),
      yesterday: intl.string(t.SEARCH_SHORTCUT_YESTERDAY),
      week: intl.string(t.SEARCH_SHORTCUT_WEEK),
      month: intl.string(t.SEARCH_SHORTCUT_MONTH),
      year: intl.string(t.SEARCH_SHORTCUT_YEAR),
    },
  };
};

/** Like `from:`. */
export const getFilterName = (word: SearchWord) => `${getNames()[word][0]}:`;
