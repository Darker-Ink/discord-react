import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './linked-roles' };

export default defineMessages({
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ACCOUNT_CONNECTED: '{platformName} connected!',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ACCOUNT_CONNECTED_PREVIEW: 'Connection Preview',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ACCOUNT_CONNECTED_PRIVACY: 'Privacy',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ACCOUNT_CONNECTED_TOOLTIP:
    'This will only appear on your profile in channels where this role was added to permissions',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_HEADER_TEXT_ALL:
    'You must verify **all** of the following accounts to get the role **{roleName}**',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_HEADER_TEXT_ANY:
    'You must verify **at least one** of the following accounts to get the role **{roleName}**',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_HEADER_TEXT_ONE:
    'You must verify the following account to get the role **{roleName}**',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MANAGE_CONNECTIONS: 'Manage Connections',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_BE: 'Must be $[](platformQuantityHook)',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_HAVE_A: 'Must have a $[](platformQuantityHook)',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_HAVE_AT_LEAST: 'Must have at least $[](platformQuantityHook)',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_HAVE_AT_MOST: 'Must have at most $[](platformQuantityHook)',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_MUST_NOT_BE: 'Must not be $[](platformQuantityHook)',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_PLATFORM_DEPRECATED: 'Linked Roles for {platformName} are being deprecated',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_PLATFORM_DISABLED: 'This platform is disabled',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_REQUIREMENTS_NOT_MET: 'Requirements not met',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ROLE_GRANTED: 'Role granted!',
  CONNECTIONS_CONNECT_ACCOUNTS_MODAL_USAGE_SETTINGS:
    "This information will be used to verify your identity to the server, and in accordance with Discord's [Privacy Policy]({privacyPolicyUrl}). You can manage apps and connections by going to [Authorized Apps](onAuthorizedApplicationsClick) or [Connections](onConnectionsClick) in user settings.",
  CONNECTIONS_IDENTITY_LINK_THROUGH_GAME: 'Link your account through the game to continue',
  CONNECTIONS_PROFILE_APP_VALUE: '**{value}** {name}',
  CONNECTIONS_PROFILE_POWERED_BY: 'Powered by $[](applicationHook)',
  CONNECTIONS_ROLE_OFFICIAL_ICON_TOOLTIP: 'Official',
  CONNECTIONS_ROLE_POPOUT_CLICK_TO_VIEW: 'Click to view',
  CONNECTIONS_ROLE_POPOUT_GET_ROLES: 'Get Linked Roles',
  CONNECTIONS_ROLE_POPOUT_HEADER_ALL: 'Has linked **all** of the following accounts:',
  CONNECTIONS_ROLE_POPOUT_HEADER_ONE: 'Has linked the following account:',
  CONNECTIONS_ROLE_POPOUT_HEADER_OR: 'Has linked **at least one** of the following accounts:',
  CONNECTIONS_ROLE_POPOUT_MUST_BE: 'Is $[](platformQuantityHook)',
  CONNECTIONS_ROLE_POPOUT_MUST_HAVE_A: 'A $[](platformQuantityHook)',
  CONNECTIONS_ROLE_POPOUT_MUST_HAVE_AT_LEAST: 'At least $[](platformQuantityHook)',
  CONNECTIONS_ROLE_POPOUT_MUST_HAVE_AT_MOST: 'At most $[](platformQuantityHook)',
  CONNECTIONS_ROLE_POPOUT_MUST_NOT_BE: 'Is not $[](platformQuantityHook)',
  CONNECTIONS_ROLE_POPOUT_VIEW_CONNECTIONS: 'View Connections',
  CONNECTIONS_ROLE_RULE_ACCOUNT_AGE: '{days, plural, one {# day} other {# days}} old account',
  CONNECTIONS_ROLE_RULE_BLUESKY_FOLLOWERS: '{count, plural, one {# follower} other {# followers}}',
  CONNECTIONS_ROLE_RULE_BLUESKY_STATUSES: '{count, plural, one {# post} other {# posts}}',
  CONNECTIONS_ROLE_RULE_EBAY_POSITIVE_FEEDBACK_PERCENTAGE: '{value}% Positive Ratings',
  CONNECTIONS_ROLE_RULE_EBAY_UNIQUE_NEGATIVE_FEEDBACK_COUNT:
    '{count, plural, one {# Negative Feedback Review} other {# Negative Feedback Reviews}}',
  CONNECTIONS_ROLE_RULE_EBAY_UNIQUE_POSITIVE_FEEDBACK_COUNT:
    '{count, plural, one {# Positive Feedback Review} other {# Positive Feedback Reviews}}',
  CONNECTIONS_ROLE_RULE_GENERIC: '{description} - **{count, number}**',
  CONNECTIONS_ROLE_RULE_LETTERBOXD_FILMS_THIS_YEAR:
    '{count, plural, one {# film logged this year} other {# films logged this year}}',
  CONNECTIONS_ROLE_RULE_LETTERBOXD_FILMS_WATCHED: '{count, plural, one {# film watched} other {# films watched}}',
  CONNECTIONS_ROLE_RULE_PAYPAL_VERIFIED: 'verified bank account',
  CONNECTIONS_ROLE_RULE_REDDIT_GOLD: 'Reddit Gold',
  CONNECTIONS_ROLE_RULE_REDDIT_KARMA: '{karma, number} Karma',
  CONNECTIONS_ROLE_RULE_REDDIT_MODERATOR: 'a subreddit moderator',
  CONNECTIONS_ROLE_RULE_STEAM_DOTA2_ITEMS: '{count, plural, one {# DOTA 2 item} other {# DOTA 2 items}} in inventory',
  CONNECTIONS_ROLE_RULE_STEAM_GAMES: '{count, plural, one {# game} other {# games}} in library',
  CONNECTIONS_ROLE_RULE_STEAM_TF2_ITEMS:
    '{count, plural, one {# Team Fortress 2 item} other {# Team Fortress 2 items}} in inventory',
  CONNECTIONS_ROLE_RULE_TIKTOK_FOLLOWER_COUNT: '{count, plural, one {# follower} other {# followers}}',
  CONNECTIONS_ROLE_RULE_TIKTOK_FOLLOWING_COUNT: '{count, number} following',
  CONNECTIONS_ROLE_RULE_TIKTOK_LIKES_COUNT: '{count, plural, one {# like} other {# likes}}',
  CONNECTIONS_ROLE_RULE_TIKTOK_VERIFIED: 'verified',
  CONNECTIONS_ROLE_RULE_TWITTER_FOLLOWERS: '{count, plural, one {# follower} other {# followers}}',
  CONNECTIONS_ROLE_RULE_TWITTER_STATUSES: '{count, plural, one {# post} other {# posts}}',
  CONNECTIONS_ROLE_RULE_TWITTER_VERIFIED: 'verified',
  CONNECTIONS_STEAM_TOOLTIP: 'Make sure your Steam profile is set to public before connecting.',
  CONNECTION_VERIFIED: 'Verified Connection',
  CONNECT_ACCOUNT_TITLE: 'Connect your accounts',
});
