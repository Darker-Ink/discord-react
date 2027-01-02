import type { CheckedRequirement } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { fromLinkValue, LinkOperator } from './linkOperators';

type DescribeValue = (count: number) => string;

const age: DescribeValue = (days) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_ACCOUNT_AGE, { days });

/** What's asked for, by service and by the name that Discord has for it. Of the others it's only that there is one. */
const VALUES: Partial<Record<string, Partial<Record<string, DescribeValue>>>> = {
  reddit: {
    created_at: age,
    total_karma: (karma) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_REDDIT_KARMA, { karma }),
    gold: () => intl.string(t.CONNECTIONS_ROLE_RULE_REDDIT_GOLD),
    mod: () => intl.string(t.CONNECTIONS_ROLE_RULE_REDDIT_MODERATOR),
  },

  steam: {
    created_at: age,
    game_count: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_STEAM_GAMES, { count }),
    item_count_tf2: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_STEAM_TF2_ITEMS, { count }),
    item_count_dota2: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_STEAM_DOTA2_ITEMS, { count }),
  },

  bluesky: {
    created_at: age,
    followers_count: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_BLUESKY_FOLLOWERS, { count }),
    statuses_count: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_BLUESKY_STATUSES, { count }),
  },

  letterboxd: {
    watches: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_LETTERBOXD_FILMS_WATCHED, { count }),

    films_in_diary_this_year: (count) =>
      intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_LETTERBOXD_FILMS_THIS_YEAR, { count }),
  },

  twitter: {
    created_at: age,
    verified: () => intl.string(t.CONNECTIONS_ROLE_RULE_TWITTER_VERIFIED),
    followers_count: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_TWITTER_FOLLOWERS, { count }),
    statuses_count: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_TWITTER_STATUSES, { count }),
  },

  paypal: {
    created_at: age,
    verified: () => intl.string(t.CONNECTIONS_ROLE_RULE_PAYPAL_VERIFIED),
  },

  ebay: {
    created_at: age,
    top_rated_seller: () => intl.string(t.CONNECTIONS_EBAY_TOP_RATED_SELLER),

    positive_feedback_percentage: (value) =>
      intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_EBAY_POSITIVE_FEEDBACK_PERCENTAGE, { value }),

    unique_positive_feedback_count: (count) =>
      intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_EBAY_UNIQUE_POSITIVE_FEEDBACK_COUNT, { count }),

    unique_negative_feedback_count: (count) =>
      intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_EBAY_UNIQUE_NEGATIVE_FEEDBACK_COUNT, { count }),
  },

  tiktok: {
    verified: () => intl.string(t.CONNECTIONS_ROLE_RULE_TIKTOK_VERIFIED),
    follower_count: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_TIKTOK_FOLLOWER_COUNT, { count }),
    following_count: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_TIKTOK_FOLLOWING_COUNT, { count }),
    likes_count: (count) => intl.formatToPlainString(t.CONNECTIONS_ROLE_RULE_TIKTOK_LIKES_COUNT, { count }),
  },
};

type Sentence = typeof t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_BE;

interface Sentences {
  byOperator: Partial<Record<number, Sentence>>;

  /** For a verified PayPal account, which isn't something that the user is. */
  has: Sentence;
}

/** What the user still has to have, like "Must have at least 5 followers". */
const DEMANDS: Sentences = {
  byOperator: {
    [LinkOperator.Equal]: t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_BE,
    [LinkOperator.NotEqual]: t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_NOT_BE,
    [LinkOperator.LessThan]: t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_HAVE_AT_MOST,
    [LinkOperator.GreaterThan]: t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_HAVE_AT_LEAST,
  },

  has: t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_HAVE_A,
};

/** What someone with the role has, like "At least 5 followers". */
const FACTS: Sentences = {
  byOperator: {
    [LinkOperator.Equal]: t.CONNECTIONS_ROLE_POPOUT_MUST_BE,
    [LinkOperator.NotEqual]: t.CONNECTIONS_ROLE_POPOUT_MUST_NOT_BE,
    [LinkOperator.LessThan]: t.CONNECTIONS_ROLE_POPOUT_MUST_HAVE_AT_MOST,
    [LinkOperator.GreaterThan]: t.CONNECTIONS_ROLE_POPOUT_MUST_HAVE_AT_LEAST,
  },

  has: t.CONNECTIONS_ROLE_POPOUT_MUST_HAVE_A,
};

const describe = (requirement: CheckedRequirement, { byOperator, has }: Sentences): ReactNode => {
  const { connection_type: type, connection_metadata_field: field, operator, value, description } = requirement;

  if (!field || !operator) {
    return null;
  }

  const count = fromLinkValue(value, operator);

  // Apps word it themselves.
  if (description) {
    return operator === LinkOperator.LessThan || operator === LinkOperator.GreaterThan
      ? intl.format(t.CONNECTIONS_ROLE_RULE_GENERIC, { description, count })
      : description;
  }

  const describeValue = VALUES[type]?.[field];

  const isPayPal = type === 'paypal' && field === 'verified' && operator === LinkOperator.Equal;
  const sentence = isPayPal ? has : byOperator[operator];

  return describeValue && sentence ? intl.format(sentence, { platformQuantityHook: () => describeValue(count) }) : null;
};

export const describeRequirement = (requirement: CheckedRequirement) => describe(requirement, DEMANDS);
export const describeMetRequirement = (requirement: CheckedRequirement) => describe(requirement, FACTS);
