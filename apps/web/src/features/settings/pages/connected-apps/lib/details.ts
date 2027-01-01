import { t } from '@discord/i18n';
import dota from '@/features/settings/pages/connected-apps/assets/dota-2.png';
import teamFortress from '@/features/settings/pages/connected-apps/assets/team-fortress-2.png';

/** A fact about an account. `field` is its name in what Discord knows about it. */
export type Detail =
  | { kind: 'count'; field: string; message: CountMessage; isPercent?: boolean; min?: number }
  | { kind: 'items'; field: string; name: TagMessage; icon: string }
  | { kind: 'tag'; field: string; label: TagMessage; isGreen?: boolean };

type CountMessage = typeof t.CONNECTIONS_PROFILE_REDDIT_KARMA | typeof t.CONNECTIONS_PROFILE_STEAM_GAMES_COUNT;

type TagMessage = typeof t.CONNECTIONS_REDDIT_GOLD;

const posts: Detail[] = [
  { kind: 'count', field: 'statuses_count', message: t.CONNECTIONS_PROFILE_TWITTER_STATUSES_COUNT },
  { kind: 'count', field: 'followers_count', message: t.CONNECTIONS_PROFILE_TWITTER_FOLLOWERS_COUNT },
];

const details = new Map<string, Detail[]>([
  ['bluesky', posts],
  ['mastodon', posts],
  ['twitter', posts],

  [
    'reddit',
    [
      { kind: 'count', field: 'total_karma', message: t.CONNECTIONS_PROFILE_REDDIT_KARMA },
      { kind: 'tag', field: 'gold', label: t.CONNECTIONS_REDDIT_GOLD },
      { kind: 'tag', field: 'mod', label: t.CONNECTIONS_REDDIT_MOD },
    ],
  ],

  [
    'steam',
    [
      { kind: 'count', field: 'game_count', message: t.CONNECTIONS_PROFILE_STEAM_GAMES_COUNT },
      { kind: 'items', field: 'item_count_dota2', name: t.CONNECTIONS_STEAM_DOTA2, icon: dota },
      { kind: 'items', field: 'item_count_tf2', name: t.CONNECTIONS_STEAM_TF2, icon: teamFortress },
    ],
  ],

  [
    'letterboxd',
    [
      { kind: 'count', field: 'watches', message: t.CONNECTIONS_PROFILE_LETTERBOXD_FILMS_WATCHED_COUNT },

      {
        kind: 'count',
        field: 'films_in_diary_this_year',
        message: t.CONNECTIONS_PROFILE_LETTERBOXD_FILMS_THIS_YEAR_COUNT,
      },
    ],
  ],

  [
    'ebay',
    [
      {
        kind: 'count',
        field: 'positive_feedback_percentage',
        message: t.CONNECTIONS_PROFILE_EBAY_POSITIVE_FEEDBACK_PERCENTAGE,
        isPercent: true,
        min: 1,
      },

      { kind: 'tag', field: 'top_rated_seller', label: t.CONNECTIONS_EBAY_TOP_RATED_SELLER },
    ],
  ],

  ['paypal', [{ kind: 'tag', field: 'verified', label: t.CONNECTIONS_PAYPAL_VERIFIED, isGreen: true }]],

  [
    'tiktok',
    [
      { kind: 'count', field: 'follower_count', message: t.CONNECTIONS_PROFILE_TIKTOK_FOLLOWERS_COUNT },
      { kind: 'count', field: 'following_count', message: t.CONNECTIONS_PROFILE_TIKTOK_FOLLOWING },
      { kind: 'count', field: 'likes_count', message: t.CONNECTIONS_PROFILE_TIKTOK_LIKES_COUNT },
      { kind: 'tag', field: 'verified', label: t.CONNECTIONS_TIKTOK_VERIFIED },
    ],
  ],
]);

const isKnown = (detail: Detail, value?: string) => {
  if (detail.kind === 'tag') {
    return value === '1';
  }

  return value !== undefined && Number(value) >= (detail.kind === 'count' ? (detail.min ?? 0) : 0);
};

/** What there's to say about an account on this service. */
export const getDetails = (type: string, metadata: Record<string, string>) => {
  return (details.get(type) ?? []).filter((detail) => isKnown(detail, metadata[detail.field]));
};
