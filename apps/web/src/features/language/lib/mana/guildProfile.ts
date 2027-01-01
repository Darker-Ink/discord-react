import { intl, t } from '@discord-react/intl';
import type { GuildProfileI18n } from 'discord-mana';

export const createGuildProfileText = (): GuildProfileI18n => ({
  GO_TO_SERVER: intl.string(t.GUILD_PROFILE_CTA_GO_TO_GUILD),
  ADOPT_TAG: intl.string(t.GUILD_PROFILE_CTA_ADOPT_TAG),
  VIEW_APPLICATION_STATUS: intl.string(t.GUILD_PROFILE_CTA_GO_TO_APPLICATION),
  APPLY_TO_JOIN: intl.string(t.GUILD_PROFILE_CTA_APPLY_TO_JOIN),
  JOIN: intl.string(t.JOIN),
  ACCEPT: intl.string(t.ACCEPT),

  MEMBERS_ONLINE: (membersOnline) => intl.formatToPlainString(t.INSTANT_INVITE_GUILD_MEMBERS_ONLINE, { membersOnline }),

  MEMBERS: (count) => intl.formatToPlainString(t.INSTANT_INVITE_GUILD_MEMBERS_TOTAL, { count }),
  ESTABLISHED: (createdAtDate) => intl.formatToPlainString(t.GUILD_PROFILE_ESTABLISHED, { createdAtDate }),
  CREATED_AT_DATE: (date) => intl.data.formatDate(date, { year: 'numeric', month: 'short' }),
  MORE_COUNT: (count) => intl.formatToPlainString(t.HORIZONTAL_OVERFLOW_LIST_MORE, { count }),

  UNKNOWN_SERVER: intl.string(t.GUILD_PROFILE_UNKNOWN_SERVER),
  UNABLE_TO_LOAD: intl.string(t.GUILD_PROFILE_LOADING_ERROR),
  PRIVATE_SERVER: intl.string(t.GUILD_PROFILE_PRIVATE_SERVER),
  PRIVATE_SERVER_BODY: intl.string(t.GUILD_PROFILE_RESTRICTED),

  NO_LEVEL: intl.string(t.PREMIUM_GUILD_TIER_0),
  PREMIUM_TIER_1: intl.string(t.PREMIUM_GUILD_TIER_1),
  PREMIUM_TIER_2: intl.string(t.PREMIUM_GUILD_TIER_2),
  PREMIUM_TIER_3: intl.string(t.PREMIUM_GUILD_TIER_3),
  BOOSTS: (count) => intl.formatToPlainString(t.SERVER_BADGE_PREMIUM_FOOTER_BOOST_COUNT, { count }),

  VERIFIED: intl.string(t.GUILD_VERIFIED),
  PARTNERED: intl.string(t.GUILD_PARTNERED),
  VERIFIED_AND_PARTNERED: intl.string(t.GUILD_VERIFIED_AND_PARTNERED),
  COMMUNITY_SERVER: intl.string(t.SERVER_BADGE_TITLE_COMMUNITY),
  DISCOVERABLE_SERVER: intl.string(t.SERVER_BADGE_TITLE_DISCOVERABLE),
  STAFF: intl.string(t.INTERNAL_EMPLOYEE_ONLY),
  UNKNOWN: intl.string(t.SERVER_BADGE_TITLE_UNKNOWN),
  VISIBILITY_PUBLIC: intl.string(t.SERVER_BADGE_DESCRIPTION_ANYONE_CAN_JOIN),
  VISIBILITY_APPLY_TO_JOIN: intl.string(t.SERVER_BADGE_DESCRIPTION_APPLICATION_REQUIRED),
  VISIBILITY_INVITE_ONLY: intl.string(t.SERVER_BADGE_DESCRIPTION_INVITE_ONLY),
});
