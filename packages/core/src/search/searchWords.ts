/** What a search can be narrowed down with, like `from: someone`. */
export type SearchWord =
  | 'from'
  | 'mentions'
  | 'has'
  | 'before'
  | 'during'
  | 'after'
  | 'in'
  | 'pinned'
  | 'authorType'
  | 'linkFrom'
  | 'fileType'
  | 'fileName';

/** The words that a search is written in. They're translated, so the app can have its own. */
export interface SearchWords {
  /** In front of the colon. The first one is the one to show. */
  names: Record<SearchWord, string[]>;

  /** What can come after `has`, by what Discord calls it. */
  has: Record<string, string>;

  authorTypes: Record<string, string>;
  days: Record<'today' | 'yesterday' | 'week' | 'month' | 'year', string>;
}

export const ENGLISH_SEARCH_WORDS: SearchWords = {
  names: {
    from: ['from'],
    mentions: ['mentions'],
    has: ['has'],
    before: ['before'],
    during: ['during', 'on'],
    after: ['after'],
    in: ['in'],
    pinned: ['pinned'],
    authorType: ['authorType'],
    linkFrom: ['linkFrom'],
    fileType: ['fileType'],
    fileName: ['fileName'],
  },

  has: {
    link: 'link',
    embed: 'embed',
    poll: 'poll',
    snapshot: 'forward',
    file: 'file',
    video: 'video',
    image: 'image',
    sound: 'sound',
    sticker: 'sticker',
  },

  authorTypes: { user: 'user', bot: 'bot', webhook: 'webhook' },
  days: { today: 'today', yesterday: 'yesterday', week: 'week', month: 'month', year: 'year' },
};
