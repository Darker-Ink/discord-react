import { ApplicationRoleConnectionMetadataType } from 'discord-api-types/v10';
import type { AppRoleRule } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';

/** How a value is compared with the one of the rule. */
export const LinkOperator = { Equal: 1, NotEqual: 2, LessThan: 3, GreaterThan: 4 } as const;

export interface LinkRule {
  field: string;
  title: string;
  operator: number;

  /** What it says with the number that's asked for. Rules that are only on or off have no number. */
  describe: (count: number) => ReactNode;

  isSwitch?: boolean;
}

/** Any of the messages with a number in it, like `ROLE_EDIT_CONNECTIONS_CONTROLS_AGE_COUNT`. */
type CountMessage = typeof t.ROLE_EDIT_CONNECTIONS_CONTROLS_AGE_COUNT;

const atLeast = (field: string, title: string, message: CountMessage): LinkRule => ({
  field,
  title,
  operator: LinkOperator.GreaterThan,
  describe: (count) => intl.format(message, { count }),
});

const is = (field: string, title: string, description: string): LinkRule => ({
  field,
  title,
  operator: LinkOperator.Equal,
  describe: () => description,
  isSwitch: true,
});

const age = () => {
  return atLeast(
    'created_at',
    intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_HEADER_ACCOUNT_AGE),
    t.ROLE_EDIT_CONNECTIONS_CONTROLS_AGE_COUNT,
  );
};

const itemsOf = (gameName: string) => {
  return intl.formatToPlainString(t.ROLE_EDIT_CONNECTIONS_CONTROLS_HEADER_ITEMS, { gameName });
};

/** What roles can require of an account, by its service. Of the others it's only that there is one. */
const RULES: Partial<Record<string, () => LinkRule[]>> = {
  bluesky: () => [
    age(),

    atLeast(
      'followers_count',
      intl.string(t.CONNECTIONS_BLUESKY_FOLLOWERS),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_FOLLOWERS_COUNT,
    ),

    atLeast(
      'statuses_count',
      intl.string(t.CONNECTIONS_BLUESKY_STATUSES),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_POSTS_COUNT,
    ),
  ],

  letterboxd: () => [
    atLeast(
      'watches',
      intl.string(t.CONNECTIONS_LETTERBOXD_FILMS_WATCHED),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_FILMS_WATCHED_COUNT,
    ),

    atLeast(
      'films_in_diary_this_year',
      intl.string(t.CONNECTIONS_LETTERBOXD_FILMS_THIS_YEAR),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_FILMS_THIS_YEAR_COUNT,
    ),
  ],

  steam: () => [
    age(),

    atLeast(
      'game_count',
      intl.string(t.CONNECTIONS_STEAM_GAMES),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_GAMES_COUNT,
    ),

    atLeast(
      'item_count_dota2',
      itemsOf(intl.string(t.CONNECTIONS_STEAM_DOTA2)),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_DOTA2_COUNT,
    ),

    atLeast(
      'item_count_tf2',
      itemsOf(intl.string(t.CONNECTIONS_STEAM_TF2)),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_TF2_COUNT,
    ),
  ],

  twitter: () => [
    age(),

    atLeast(
      'followers_count',
      intl.string(t.CONNECTIONS_TWITTER_FOLLOWERS),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_FOLLOWERS_COUNT,
    ),

    atLeast(
      'statuses_count',
      intl.string(t.CONNECTIONS_TWITTER_STATUSES),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_TWEETS_COUNT,
    ),

    is(
      'verified',
      intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_HEADER_VERIFIED),
      intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_BE_VERIFIED),
    ),
  ],

  reddit: () => [
    age(),

    atLeast(
      'total_karma',
      intl.string(t.CONNECTIONS_REDDIT_KARMA),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_KARMA_COUNT,
    ),

    is('mod', intl.string(t.CONNECTIONS_REDDIT_MOD), intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_BE_MOD)),

    is('gold', intl.string(t.CONNECTIONS_REDDIT_GOLD), intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_GOLD)),
  ],

  paypal: () => [
    age(),

    is(
      'verified',
      intl.string(t.CONNECTIONS_PAYPAL_VERIFIED),
      intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_PAYPAL_VERIFIED_BANK_ACCOUNT),
    ),
  ],

  ebay: () => [
    age(),

    atLeast(
      'positive_feedback_percentage',
      intl.string(t.CONNECTIONS_EBAY_POSITIVE_FEEDBACK_PERCENTAGE),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_POSITIVE_FEEDBACK_PERCENTAGE_COUNT,
    ),

    atLeast(
      'unique_positive_feedback_count',
      intl.string(t.CONNECTIONS_EBAY_UNIQUE_POSITIVE_FEEDBACK_COUNT),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_UNIQUE_POSITIVE_FEEDBACK_COUNT,
    ),

    {
      ...atLeast(
        'unique_negative_feedback_count',
        intl.string(t.CONNECTIONS_EBAY_UNIQUE_NEGATIVE_FEEDBACK_COUNT),
        t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_MOST_UNIQUE_NEGATIVE_FEEDBACK_COUNT,
      ),
      operator: LinkOperator.LessThan,
    },

    is(
      'top_rated_seller',
      intl.string(t.CONNECTIONS_EBAY_TOP_RATED_SELLER),
      intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_BE_TOP_RATED_SELLER),
    ),
  ],

  tiktok: () => [
    is(
      'verified',
      intl.string(t.CONNECTIONS_TIKTOK_VERIFIED),
      intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_BE_VERIFIED),
    ),

    atLeast(
      'follower_count',
      intl.string(t.CONNECTIONS_TIKTOK_FOLLOWERS),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_FOLLOWERS_COUNT,
    ),

    atLeast(
      'following_count',
      intl.string(t.CONNECTIONS_TIKTOK_FOLLOWING),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_FOLLOWING_COUNT,
    ),

    atLeast(
      'likes_count',
      intl.string(t.CONNECTIONS_TIKTOK_LIKES),
      t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_AT_LEAST_LIKES_COUNT,
    ),
  ],
};

export const getServiceRules = (type: string) => RULES[type]?.() ?? [];

const { IntegerLessThanOrEqual, DatetimeLessThanOrEqual, IntegerGreaterThanOrEqual, DatetimeGreaterThanOrEqual } =
  ApplicationRoleConnectionMetadataType;

const { IntegerEqual, IntegerNotEqual, BooleanEqual, BooleanNotEqual } = ApplicationRoleConnectionMetadataType;

const APP_OPERATORS: Partial<Record<number, number>> = {
  [IntegerLessThanOrEqual]: LinkOperator.LessThan,
  [DatetimeLessThanOrEqual]: LinkOperator.LessThan,
  [IntegerGreaterThanOrEqual]: LinkOperator.GreaterThan,
  [DatetimeGreaterThanOrEqual]: LinkOperator.GreaterThan,
  [IntegerEqual]: LinkOperator.Equal,
  [BooleanEqual]: LinkOperator.Equal,
  [IntegerNotEqual]: LinkOperator.NotEqual,
  [BooleanNotEqual]: LinkOperator.NotEqual,
};

/** The ones that an app made up itself. */
export const getAppRules = (rules: AppRoleRule[]) =>
  rules.flatMap(({ key, name, description, type }): LinkRule[] => {
    const operator = APP_OPERATORS[type];

    return operator
      ? [
          {
            field: key,
            title: name,
            operator,
            describe: () => description,
            isSwitch: type === (BooleanEqual as number) || type === (BooleanNotEqual as number),
          },
        ]
      : [];
  });

/** "At least 5" is kept as "more than 4". */
export const toLinkValue = (count: number, operator: number) => {
  switch (operator) {
    case LinkOperator.GreaterThan:
      return String(Math.max(0, count - 1));

    case LinkOperator.LessThan:
      return String(Math.max(1, count + 1));

    default:
      return String(count);
  }
};

export const getMinCount = (operator: number) => {
  switch (operator) {
    case LinkOperator.GreaterThan:
      return 1;

    case LinkOperator.LessThan:
      return 0;

    default:
      return undefined;
  }
};

export const fromLinkValue = (value: string | null | undefined, operator: number) => {
  const count = Math.round(Number(value ?? 0));

  switch (operator) {
    case LinkOperator.GreaterThan:
      return Math.max(1, count + 1);

    case LinkOperator.LessThan:
      return Math.max(0, count - 1);

    default:
      return count;
  }
};
