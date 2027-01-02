import { GuildFeature, Permissions, type Guild } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  AnalyticsIcon,
  BadgeIcon,
  BoostGemIcon,
  ClipboardListIcon,
  DenyIcon,
  EnvelopeIcon,
  FriendsIcon,
  GroupIcon,
  ListNumberedIcon,
  ModerationIcon,
  PuzzlePieceIcon,
  ReactionIcon,
  ServerGridIcon,
  ServerIcon,
  ShieldUserIcon,
  SoundboardIcon,
  StickerIcon,
  TagIcon,
  UserIcon,
  UserPlusIcon,
  type IconProps,
} from 'discord-mana';
import type { ComponentType } from 'react';

export interface ServerPageInfo {
  label: PlainMessage;

  /** Instead of `label`, in a community. */
  communityLabel?: PlainMessage;

  /** In the menu of the server, for every kind of server. */
  menuLabel?: PlainMessage;

  icon: ComponentType<IconProps<'color'>>;

  /** Any of them shows it. Without this, everyone who can open the settings sees it. */
  needs?: bigint[];

  isShown?: (guild: Guild) => boolean;
}

const EXPRESSIONS = [Permissions.ManageGuildExpressions, Permissions.CreateGuildExpressions];
const MANAGE = [Permissions.ManageGuild];

const isCommunity = ({ features }: Guild) => features.includes(GuildFeature.Community);

/** The pages of a server's settings, in order. */
export const SERVER_PAGES = {
  profile: { label: t.GUILD_SETTINGS_PROFILE, icon: UserIcon },
  tag: { label: t.GUILD_SETTINGS_TAG, icon: TagIcon, needs: MANAGE },
  engagement: { label: t.GUILD_SETTINGS_ENGAGEMENT, icon: FriendsIcon },

  'boost-perks': { label: t.GUILD_SETTINGS_BOOST_PERKS, icon: BoostGemIcon },

  emoji: { label: t.EMOJI, icon: ReactionIcon, needs: EXPRESSIONS },
  stickers: { label: t.GUILD_SETTINGS_STICKERS, icon: StickerIcon, needs: EXPRESSIONS },
  soundboard: { label: t.GUILD_SETTINGS_SOUNDBOARD, icon: SoundboardIcon, needs: EXPRESSIONS },

  members: {
    label: t.MEMBERS,
    icon: GroupIcon,
    needs: [
      Permissions.ManageGuild,
      Permissions.ManageRoles,
      Permissions.ManageNicknames,
      Permissions.BanMembers,
      Permissions.KickMembers,
      Permissions.ModerateMembers,
    ],
  },

  roles: { label: t.ROLES, icon: BadgeIcon, needs: [Permissions.ManageRoles] },
  invites: { label: t.GUILD_SETTINGS_INVITES, icon: UserPlusIcon, needs: MANAGE },
  access: { label: t.GUILD_SETTINGS_ACCESS_PAGE, icon: EnvelopeIcon, needs: MANAGE },

  integrations: {
    label: t.INTEGRATIONS,
    icon: PuzzlePieceIcon,
    needs: [Permissions.ManageGuild, Permissions.ManageWebhooks],
  },

  safety: { label: t.SAFETY_SETUP, icon: ShieldUserIcon, needs: MANAGE },
  'audit-log': { label: t.GUILD_SETTINGS_LABEL_AUDIT_LOG, icon: ClipboardListIcon, needs: [Permissions.ViewAuditLog] },
  bans: { label: t.BANS, icon: DenyIcon, needs: [Permissions.BanMembers, Permissions.ViewAuditLog] },

  // Part of the safety page of a community.
  automod: {
    label: t.GUILD_SETTINGS_AUTOMOD_TITLE,
    icon: ModerationIcon,
    needs: MANAGE,
    isShown: (guild) => !isCommunity(guild),
  },

  community: {
    label: t.GUILD_SETTINGS_COMMUNITY_ENABLE_COMMUNITY,
    communityLabel: t.GUILD_SETTINGS_COMMUNITY_OVERVIEW,
    menuLabel: t.GUILD_SETTINGS_COMMUNITY,
    icon: ServerIcon,
    needs: MANAGE,
  },

  onboarding: {
    label: t.ONBOARDING,
    icon: ListNumberedIcon,
    needs: [Permissions.ManageGuild | Permissions.ManageRoles],
    isShown: isCommunity,
  },

  insights: {
    label: t.SERVER_INSIGHTS,
    icon: AnalyticsIcon,
    needs: [Permissions.ViewGuildInsights],
    isShown: isCommunity,
  },

  template: { label: t.GUILD_TEMPLATES, icon: ServerGridIcon, needs: MANAGE },
} satisfies Record<string, ServerPageInfo>;

export type ServerPageKey = keyof typeof SERVER_PAGES;

export const SERVER_PAGE_KEYS = Object.keys(SERVER_PAGES) as ServerPageKey[];

export const canOpenPage = (key: ServerPageKey, guild: Guild, canAny: (...permissions: bigint[]) => boolean) => {
  const { needs, isShown = () => true }: ServerPageInfo = SERVER_PAGES[key];

  return (!needs || canAny(...needs)) && isShown(guild);
};

export const getPageLabel = (key: ServerPageKey, guild: Guild) => {
  const { label, communityLabel }: ServerPageInfo = SERVER_PAGES[key];

  return intl.string((isCommunity(guild) && communityLabel) || label);
};

export const getPageMenuLabel = (key: ServerPageKey) => {
  const { label, menuLabel = label }: ServerPageInfo = SERVER_PAGES[key];

  return intl.string(menuLabel);
};

/** The others don't show yet. Their content is in `pages.ts`. */
const BUILT: ReadonlySet<ServerPageKey> = new Set([
  'profile',
  'tag',
  'engagement',
  'boost-perks',
  'emoji',
  'stickers',
  'soundboard',
  'members',
  'roles',
  'invites',
  'access',
  'integrations',
  'safety',
  'bans',
  'audit-log',
  'automod',
  'community',
  'onboarding',
  'insights',
  'template',
]);

export const isPageBuilt = (key: ServerPageKey) => BUILT.has(key);
