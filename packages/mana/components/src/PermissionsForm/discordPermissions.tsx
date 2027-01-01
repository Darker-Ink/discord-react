import type { ReactNode } from 'react';
import { PermissionWarning } from './PermissionWarning';
import { DEFAULT_PERMISSIONS_I18N, type PermissionsI18n } from './permissionsI18n';
import type { WarningHook } from './text/channelDescriptions';
import type { Permission, PermissionSection } from './types';

const bit = (n: number) => 1n << BigInt(n);

/** Discord's permission flags, as the client defines them. */
export const DiscordPermissionFlags = {
  CREATE_INSTANT_INVITE: bit(0),
  KICK_MEMBERS: bit(1),
  BAN_MEMBERS: bit(2),
  ADMINISTRATOR: bit(3),
  MANAGE_CHANNELS: bit(4),
  MANAGE_GUILD: bit(5),
  CHANGE_NICKNAME: bit(26),
  MANAGE_NICKNAMES: bit(27),
  MANAGE_ROLES: bit(28),
  MANAGE_WEBHOOKS: bit(29),
  MANAGE_GUILD_EXPRESSIONS: bit(30),
  CREATE_GUILD_EXPRESSIONS: bit(43),
  VIEW_AUDIT_LOG: bit(7),
  VIEW_CHANNEL: bit(10),
  VIEW_GUILD_ANALYTICS: bit(19),
  VIEW_CREATOR_MONETIZATION_ANALYTICS: bit(41),
  MODERATE_MEMBERS: bit(40),
  USE_EMBEDDED_ACTIVITIES: bit(39),
  USE_EXTERNAL_APPS: bit(50),
  SEND_MESSAGES: bit(11),
  SEND_TTS_MESSAGES: bit(12),
  MANAGE_MESSAGES: bit(13),
  EMBED_LINKS: bit(14),
  ATTACH_FILES: bit(15),
  READ_MESSAGE_HISTORY: bit(16),
  MENTION_EVERYONE: bit(17),
  USE_EXTERNAL_EMOJIS: bit(18),
  ADD_REACTIONS: bit(6),
  USE_APPLICATION_COMMANDS: bit(31),
  MANAGE_THREADS: bit(34),
  CREATE_PUBLIC_THREADS: bit(35),
  CREATE_PRIVATE_THREADS: bit(36),
  USE_EXTERNAL_STICKERS: bit(37),
  SEND_MESSAGES_IN_THREADS: bit(38),
  SEND_VOICE_MESSAGES: bit(46),
  SEND_POLLS: bit(49),
  PIN_MESSAGES: bit(51),
  BYPASS_SLOWMODE: bit(52),
  MANAGE_OFFICIAL_MESSAGES: bit(53),
  CONNECT: bit(20),
  SPEAK: bit(21),
  MUTE_MEMBERS: bit(22),
  DEAFEN_MEMBERS: bit(23),
  MOVE_MEMBERS: bit(24),
  USE_VAD: bit(25),
  PRIORITY_SPEAKER: bit(8),
  STREAM: bit(9),
  USE_SOUNDBOARD: bit(42),
  USE_EXTERNAL_SOUNDS: bit(45),
  SET_VOICE_CHANNEL_STATUS: bit(48),
  REQUEST_TO_SPEAK: bit(32),
  MANAGE_EVENTS: bit(33),
  CREATE_EVENTS: bit(44),
} as const;

export type DiscordPermissionName = keyof typeof DiscordPermissionFlags;

/**
 * The permissions the client labels "Elevated": they need two-factor authentication when the server requires
 * it for moderation.
 */
export const DISCORD_ELEVATED_PERMISSIONS: readonly DiscordPermissionName[] = [
  'KICK_MEMBERS',
  'BAN_MEMBERS',
  'ADMINISTRATOR',
  'MANAGE_CHANNELS',
  'MANAGE_GUILD',
  'MANAGE_ROLES',
  'MANAGE_MESSAGES',
  'MANAGE_THREADS',
  'MODERATE_MEMBERS',
];

export type DiscordChannelType =
  | 'GUILD_TEXT'
  | 'GUILD_VOICE'
  | 'GUILD_CATEGORY'
  | 'GUILD_ANNOUNCEMENT'
  | 'GUILD_STAGE_VOICE'
  | 'GUILD_FORUM'
  | 'GUILD_MEDIA';

export interface DiscordPermission extends Permission {
  id: DiscordPermissionName;
  flag: bigint;
  elevated: boolean;
}

export interface DiscordPermissionSectionsOptions {
  /** A channel's overwrites instead of a role's server permissions. */
  channelType?: DiscordChannelType;
  /** Overwrites for @everyone, whose View Channel and Connect descriptions explain how to make a channel private. */
  everyone?: boolean;
  /** Community servers also list Server Insights and the Stage channel permissions. */
  community?: boolean;
  /** Servers that can sell subscriptions also list Server Subscription Insights. */
  creatorMonetization?: boolean;
  /** Verified servers also list Manage Official Messages. */
  verified?: boolean;
  /** Stage channels with video list Video too. */
  stageVideo?: boolean;
  /** Warn in a forum's Create Posts description, as the client does while the overwrite denies it. */
  createPostsDisabled?: boolean;
  /** Warn in a voice channel's Send Messages description. */
  sendMessagesDisabled?: boolean;
  /** Warn in a voice channel's Read Message History description. */
  readMessageHistoryDisabled?: boolean;
  /** Makes the "Push to Talk (Priority)" keybind in Priority Speaker's description a link. */
  onPriorityKeybindClick?: () => void;
  /** Adds the client's "Enable AutoMod" link to the chat sections of voice, Stage, forum and media channels. */
  onSetUpAutomod?: () => void;
  /** The help center locale of the description links. */
  helpCenterLocale?: string;
}

interface PermissionText {
  title: string;
  description: ReactNode;
}

type PermissionTexts = Partial<Record<DiscordPermissionName, PermissionText>>;

const helpCenterArticle = (locale: string, id: string) => `https://support.discord.com/hc/${locale}/articles/${id}`;

const renderWarning: WarningHook = (content, key) => <PermissionWarning key={key}>{content}</PermissionWarning>;

const getServerPermissionTexts = (
  text: PermissionsI18n,
  { helpCenterLocale = 'en-us', onPriorityKeybindClick }: DiscordPermissionSectionsOptions,
): PermissionTexts => {
  const SOUNDBOARD_ARTICLE_URL = helpCenterArticle(helpCenterLocale, '12612888127767');
  return {
    VIEW_CHANNEL: {
      title: text.ROLE_PERMISSIONS_VIEW_CHANNEL,
      description: text.ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION,
    },
    MANAGE_CHANNELS: { title: text.MANAGE_CHANNELS, description: text.ROLE_PERMISSIONS_MANAGE_CHANNELS_DESCRIPTION },
    MANAGE_ROLES: {
      title: text.MANAGE_ROLES,
      description: text.ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION,
    },
    MANAGE_GUILD_EXPRESSIONS: {
      title: text.MANAGE_EXPRESSIONS,
      description: text.ROLE_PERMISSIONS_MANAGE_EXPRESSIONS_DESCRIPTION,
    },
    CREATE_GUILD_EXPRESSIONS: {
      title: text.CREATE_EXPRESSIONS,
      description: text.ROLE_PERMISSIONS_CREATE_EXPRESSIONS_DESCRIPTION,
    },
    VIEW_AUDIT_LOG: {
      title: text.VIEW_AUDIT_LOG,
      description: text.ROLE_PERMISSIONS_VIEW_AUDIT_LOG_DESCRIPTION,
    },
    VIEW_GUILD_ANALYTICS: {
      title: text.VIEW_GUILD_ANALYTICS,
      description: text.ROLE_PERMISSIONS_VIEW_GUILD_ANALYTICS_DESCRIPTION,
    },
    VIEW_CREATOR_MONETIZATION_ANALYTICS: {
      title: text.VIEW_CREATOR_MONETIZATION_ANALYTICS,
      description: text.ROLE_PERMISSIONS_VIEW_CREATOR_MONETIZATION_ANALYTICS_DESCRIPTION,
    },
    MANAGE_WEBHOOKS: {
      title: text.MANAGE_WEBHOOKS,
      description: text.ROLE_PERMISSIONS_MANAGE_WEBHOOKS_DESCRIPTION,
    },
    MANAGE_GUILD: {
      title: text.MANAGE_SERVER,
      description: text.ROLE_PERMISSIONS_MANAGE_SERVER_DESCRIPTION,
    },
    CREATE_INSTANT_INVITE: {
      title: text.CREATE_INSTANT_INVITE,
      description: text.ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION,
    },
    CHANGE_NICKNAME: {
      title: text.CHANGE_NICKNAME,
      description: text.ROLE_PERMISSIONS_CHANGE_NICKNAME_DESCRIPTION,
    },
    MANAGE_NICKNAMES: {
      title: text.MANAGE_NICKNAMES,
      description: text.ROLE_PERMISSIONS_MANAGE_NICKNAMES_DESCRIPTION,
    },
    KICK_MEMBERS: {
      title: text.KICK_MEMBERS_AND_REVIEW_APPLICATIONS,
      description: text.ROLE_PERMISSIONS_KICK_MEMBERS_AND_REVIEW_APPLICATION_DESCRIPTION,
    },
    BAN_MEMBERS: {
      title: text.BAN_MEMBERS,
      description: text.ROLE_PERMISSIONS_BAN_MEMBERS_DESCRIPTION,
    },
    MODERATE_MEMBERS: {
      title: text.MODERATE_MEMBER,
      description: text.ROLE_PERMISSIONS_MODERATE_MEMBER_DESCRIPTION,
    },
    SEND_MESSAGES: {
      title: text.SEND_MESSAGES_AND_CREATE_FORUM_POSTS,
      description: text.ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION,
    },
    EMBED_LINKS: {
      title: text.EMBED_LINKS,
      description: text.ROLE_PERMISSIONS_EMBED_LINKS_DESCRIPTION,
    },
    ATTACH_FILES: { title: text.ATTACH_FILES, description: text.ROLE_PERMISSIONS_ATTACH_FILES_DESCRIPTION },
    ADD_REACTIONS: {
      title: text.ADD_REACTIONS,
      description: text.ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION,
    },
    USE_EXTERNAL_EMOJIS: {
      title: text.ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS,
      description: text.ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS_DESCRIPTION,
    },
    USE_EXTERNAL_STICKERS: {
      title: text.ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS,
      description: text.ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS_DESCRIPTION,
    },
    MENTION_EVERYONE: {
      title: text.MENTION_EVERYONE,
      description: text.ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION,
    },
    MANAGE_MESSAGES: {
      title: text.MANAGE_MESSAGES,
      description: text.ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION,
    },
    PIN_MESSAGES: { title: text.PIN_MESSAGES, description: text.ROLE_PERMISSIONS_PIN_MESSAGES_DESCRIPTION },
    BYPASS_SLOWMODE: {
      title: text.BYPASS_SLOWMODE,
      description: text.ROLE_PERMISSIONS_BYPASS_SLOWMODE_DESCRIPTION,
    },
    MANAGE_OFFICIAL_MESSAGES: {
      title: text.ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES,
      description: text.ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES_DESCRIPTION,
    },
    READ_MESSAGE_HISTORY: {
      title: text.READ_MESSAGE_HISTORY,
      description: text.ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION,
    },
    SEND_TTS_MESSAGES: {
      title: text.ROLE_PERMISSIONS_SEND_TTS_MESSAGES,
      description: text.ROLE_PERMISSIONS_SEND_TTS_MESSAGES_DESCRIPTION,
    },
    USE_APPLICATION_COMMANDS: {
      title: text.ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS,
      description: text.ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS_GUILD_DESCRIPTION,
    },
    USE_EXTERNAL_APPS: {
      title: text.ROLE_PERMISSIONS_USE_EXTERNAL_APPS,
      description: text.ROLE_PERMISSIONS_USE_EXTERNAL_APPS_GUILD_DESCRIPTION,
    },
    SEND_VOICE_MESSAGES: {
      title: text.ROLE_PERMISSIONS_SEND_VOICE_MESSAGE,
      description: text.ROLE_PERMISSIONS_SEND_VOICE_MESSAGE_GUILD_DESCRIPTION,
    },
    SEND_POLLS: {
      title: text.ROLE_PERMISSIONS_SEND_POLLS,
      description: text.ROLE_PERMISSIONS_SEND_POLLS_DESCRIPTION_GUILD,
    },
    CONNECT: { title: text.CONNECT, description: text.ROLE_PERMISSIONS_CONNECT_DESCRIPTION },
    SPEAK: {
      title: text.SPEAK,
      description: text.ROLE_PERMISSIONS_SPEAK_DESCRIPTION,
    },
    STREAM: {
      title: text.VIDEO,
      description: text.ROLE_PERMISSIONS_STREAM_DESCRIPTION,
    },
    USE_EMBEDDED_ACTIVITIES: {
      title: text.USE_EMBEDDED_ACTIVITIES,
      description: text.ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION,
    },
    USE_SOUNDBOARD: {
      title: text.USE_SOUNDBOARD,
      description: text.ROLE_PERMISSIONS_USE_SOUNDBOARD_DESCRIPTION_LEARN_MORE(SOUNDBOARD_ARTICLE_URL),
    },
    USE_EXTERNAL_SOUNDS: {
      title: text.USE_EXTERNAL_SOUNDS,
      description: text.ROLE_PERMISSIONS_USE_EXTERNAL_SOUNDS_DESCRIPTION,
    },
    USE_VAD: {
      title: text.USE_VAD,
      description: text.ROLE_PERMISSIONS_USE_VAD_DESCRIPTION,
    },
    PRIORITY_SPEAKER: {
      title: text.PRIORITY_SPEAKER,
      description: text.ROLE_PERMISSIONS_PRIORITY_SPEAKER_DESCRIPTION_APP(onPriorityKeybindClick),
    },
    MUTE_MEMBERS: {
      title: text.MUTE_MEMBERS,
      description: text.ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION,
    },
    DEAFEN_MEMBERS: {
      title: text.DEAFEN_MEMBERS,
      description: text.ROLE_PERMISSIONS_DEAFEN_MEMBERS_DESCRIPTION,
    },
    MOVE_MEMBERS: {
      title: text.MOVE_MEMBERS,
      description: text.ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION,
    },
    REQUEST_TO_SPEAK: {
      title: text.REQUEST_TO_SPEAK,
      description: text.ROLE_PERMISSIONS_REQUEST_TO_SPEAK_DESCRIPTION,
    },
    ADMINISTRATOR: {
      title: text.ADMINISTRATOR,
      description: text.ROLE_PERMISSIONS_ADMINISTRATOR_DESCRIPTION,
    },
    MANAGE_EVENTS: { title: text.MANAGE_EVENTS, description: text.ROLE_PERMISSIONS_MANAGE_EVENTS_DESCRIPTION },
    CREATE_EVENTS: { title: text.CREATE_EVENTS, description: text.ROLE_PERMISSIONS_CREATE_EVENTS_DESCRIPTION },
    MANAGE_THREADS: {
      title: text.MANAGE_THREADS_AND_FORUM_POSTS,
      description: text.ROLE_PERMISSIONS_MANAGE_THREADS_AND_FORUMS_DESCRIPTION,
    },
    CREATE_PUBLIC_THREADS: {
      title: text.CREATE_PUBLIC_THREADS,
      description: text.ROLE_PERMISSIONS_CREATE_PUBLIC_THREADS_DESCRIPTION,
    },
    CREATE_PRIVATE_THREADS: {
      title: text.CREATE_PRIVATE_THREADS,
      description: text.ROLE_PERMISSIONS_CREATE_PRIVATE_THREADS_DESCRIPTION,
    },
    SEND_MESSAGES_IN_THREADS: {
      title: text.SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS,
      description: text.ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS_DESCRIPTION,
    },
    SET_VOICE_CHANNEL_STATUS: {
      title: text.VOICE_CHANNEL_STATUS_PERMISSION_TITLE,
      description: text.VOICE_CHANNEL_STATUS_PERMISSION_DESCRIPTION,
    },
  };
};

const getChannelPermissionTexts = (
  text: PermissionsI18n,
  type: DiscordChannelType,
  everyone: boolean,
  options: DiscordPermissionSectionsOptions,
): PermissionTexts => {
  const { helpCenterLocale = 'en-us', onPriorityKeybindClick } = options;
  const SOUNDBOARD_ARTICLE_URL = helpCenterArticle(helpCenterLocale, '12612888127767');
  const ANNOUNCEMENT_CHANNELS_ARTICLE_URL = helpCenterArticle(helpCenterLocale, '360032008192');
  const threadsOnly = type === 'GUILD_FORUM' || type === 'GUILD_MEDIA';
  return {
    VIEW_CHANNEL: {
      title: type === 'GUILD_CATEGORY' ? text.ROLE_PERMISSIONS_VIEW_CHANNEL : text.VIEW_CHANNEL,
      description: (() => {
        if (everyone)
          switch (type) {
            case 'GUILD_CATEGORY':
              return text.ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_CATEGORY_EVERYONE;
            case 'GUILD_VOICE':
            case 'GUILD_STAGE_VOICE':
              return text.ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_VOICE_EVERYONE;
            default:
              return text.ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_TEXT_EVERYONE;
          }
        return type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_VIEW_CHANNEL_DESCRIPTION_CHANNEL;
      })(),
    },
    MANAGE_CHANNELS: {
      title: type === 'GUILD_CATEGORY' ? text.MANAGE_CHANNELS : text.MANAGE_CHANNEL,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_CATEGORY;
          case 'GUILD_VOICE':
            return text.ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_VOICE;
          case 'GUILD_STAGE_VOICE':
            return text.ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_STAGE;
          default:
            return text.ROLE_PERMISSIONS_MANAGE_CHANNEL_DESCRIPTION_TEXT;
        }
      })(),
    },
    MANAGE_ROLES: {
      title: text.MANAGE_PERMISSIONS,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION_CATEGORY;
          case 'GUILD_STAGE_VOICE':
            return text.ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION_STAGE;
          default:
            return text.ROLE_PERMISSIONS_MANAGE_ROLES_DESCRIPTION_CHANNEL;
        }
      })(),
    },
    MANAGE_WEBHOOKS: {
      title: text.MANAGE_WEBHOOKS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_MANAGE_WEBHOOKS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_MANAGE_WEBHOOKS_DESCRIPTION_CHANNEL,
    },
    CREATE_INSTANT_INVITE: {
      title: text.CREATE_INSTANT_INVITE,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION_CATEGORY;
          case 'GUILD_VOICE':
          case 'GUILD_STAGE_VOICE':
            return text.ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION_VOICE;
          default:
            return text.ROLE_PERMISSIONS_CREATE_INSTANT_INVITE_DESCRIPTION_TEXT;
        }
      })(),
    },
    SEND_MESSAGES: {
      title: threadsOnly
        ? text.CREATE_FORUM_POSTS
        : type === 'GUILD_CATEGORY'
          ? text.SEND_MESSAGES_AND_CREATE_FORUM_POSTS
          : text.SEND_MESSAGES,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_CATEGORY;
          case 'GUILD_FORUM':
            return options.createPostsDisabled
              ? text.ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_TEXT_DISABLED(renderWarning)
              : text.ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_TEXT;
          case 'GUILD_MEDIA':
            return text.ROLE_PERMISSIONS_SEND_MESSAGES_WITH_FORUMS_DESCRIPTION_TEXT;
          case 'GUILD_ANNOUNCEMENT':
            return text.ROLE_PERMISSIONS_SEND_MESSAGES_DESCRIPTION_ANNOUNCEMENT(ANNOUNCEMENT_CHANNELS_ARTICLE_URL);
          case 'GUILD_VOICE':
            return options.sendMessagesDisabled
              ? text.ROLE_PERMISSIONS_SEND_MESSAGES_WITH_TIV_DESCRIPTION_TEXT_DISABLED(renderWarning)
              : text.ROLE_PERMISSIONS_SEND_MESSAGES_DESCRIPTION_TEXT;
          default:
            return text.ROLE_PERMISSIONS_SEND_MESSAGES_DESCRIPTION_TEXT;
        }
      })(),
    },
    EMBED_LINKS: {
      title: text.EMBED_LINKS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_EMBED_LINKS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_EMBED_LINKS_DESCRIPTION_TEXT,
    },
    ATTACH_FILES: {
      title: text.ATTACH_FILES,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_ATTACH_FILES_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_ATTACH_FILES_DESCRIPTION_TEXT,
    },
    ADD_REACTIONS: {
      title: text.ADD_REACTIONS,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION_CATEGORY;
          case 'GUILD_VOICE':
            return text.ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION_TEXT_WITH_VOICE_CHANNEL_EFFECTS;
          default:
            return text.ROLE_PERMISSIONS_ADD_REACTIONS_DESCRIPTION_TEXT;
        }
      })(),
    },
    USE_EXTERNAL_EMOJIS: {
      title: text.ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_USE_EXTERNAL_EMOJIS_DESCRIPTION_TEXT,
    },
    USE_EXTERNAL_STICKERS: {
      title: text.ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_USE_EXTERNAL_STICKERS_DESCRIPTION_TEXT,
    },
    MENTION_EVERYONE: {
      title: type === 'GUILD_STAGE_VOICE' ? text.MENTION_EVERYONE_STAGE : text.MENTION_EVERYONE,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION_CATEGORY
          : type === 'GUILD_STAGE_VOICE'
            ? text.ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION_STAGE
            : text.ROLE_PERMISSIONS_MENTION_EVERYONE_DESCRIPTION_TEXT,
    },
    MANAGE_MESSAGES: {
      title: text.MANAGE_MESSAGES,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION_CATEGORY;
          case 'GUILD_ANNOUNCEMENT':
            return text.ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION_ANNOUNCEMENT(ANNOUNCEMENT_CHANNELS_ARTICLE_URL);
          default:
            return text.ROLE_PERMISSIONS_MANAGE_MESSAGES_DESCRIPTION_TEXT;
        }
      })(),
    },
    PIN_MESSAGES: {
      title: text.PIN_MESSAGES,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_PIN_MESSAGES_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_PIN_MESSAGES_DESCRIPTION_TEXT,
    },
    BYPASS_SLOWMODE: {
      title: text.BYPASS_SLOWMODE,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_BYPASS_SLOWMODE_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_BYPASS_SLOWMODE_DESCRIPTION_TEXT,
    },
    MANAGE_OFFICIAL_MESSAGES: {
      title: text.ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES_DESCRIPTION_TEXT,
    },
    READ_MESSAGE_HISTORY: {
      title: threadsOnly ? text.READ_POST_HISTORY : text.READ_MESSAGE_HISTORY,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_CATEGORY;
          case 'GUILD_VOICE':
            return options.readMessageHistoryDisabled
              ? text.ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_WITH_TIV_DESCRIPTION_TEXT_DISABLED(renderWarning)
              : text.ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_TEXT;
          case 'GUILD_FORUM':
          case 'GUILD_MEDIA':
            return text.ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_FORUM_CHANNEL;
          default:
            return text.ROLE_PERMISSIONS_READ_MESSAGE_HISTORY_DESCRIPTION_TEXT;
        }
      })(),
    },
    SEND_TTS_MESSAGES: {
      title: text.ROLE_PERMISSIONS_SEND_TTS_MESSAGES,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_SEND_TTS_MESSAGES_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_SEND_TTS_MESSAGES_DESCRIPTION_TEXT,
    },
    USE_APPLICATION_COMMANDS: {
      title: text.ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_USE_APPLICATION_COMMANDS_DESCRIPTION_TEXT,
    },
    SEND_VOICE_MESSAGES: {
      title: text.ROLE_PERMISSIONS_SEND_VOICE_MESSAGE,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_SEND_VOICE_MESSAGES_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_SEND_VOICE_MESSAGES_DESCRIPTION_TEXT,
    },
    SEND_POLLS: {
      title: text.ROLE_PERMISSIONS_SEND_POLLS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_SEND_POLLS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_SEND_POLLS_DESCRIPTION_TEXT,
    },
    CONNECT: {
      title: text.CONNECT,
      description: (() => {
        if (everyone)
          switch (type) {
            case 'GUILD_CATEGORY':
              return text.ROLE_PERMISSIONS_CONNECT_DESCRIPTION_CATEGORY_EVERYONE;
            case 'GUILD_STAGE_VOICE':
              return text.ROLE_PERMISSIONS_CONNECT_DESCRIPTION_STAGE_EVERYONE;
            default:
              return text.ROLE_PERMISSIONS_CONNECT_DESCRIPTION_VOICE_EVERYONE;
          }
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_CONNECT_DESCRIPTION_CATEGORY;
          case 'GUILD_STAGE_VOICE':
            return text.ROLE_PERMISSIONS_CONNECT_DESCRIPTION_STAGE;
          default:
            return text.ROLE_PERMISSIONS_CONNECT_DESCRIPTION_VOICE;
        }
      })(),
    },
    SPEAK: {
      title: text.SPEAK,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_SPEAK_DESCRIPTION_CATEGORY;
          case 'GUILD_STAGE_VOICE':
            return text.ROLE_PERMISSIONS_SPEAK_DESCRIPTION_STAGE;
          default:
            return text.ROLE_PERMISSIONS_SPEAK_DESCRIPTION_VOICE;
        }
      })(),
    },
    STREAM: {
      title: text.VIDEO,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_STREAM_DESCRIPTION_CATEGORY;
          case 'GUILD_STAGE_VOICE':
            return text.ROLE_PERMISSIONS_STREAM_DESCRIPTION_STAGE;
          default:
            return text.ROLE_PERMISSIONS_STREAM_DESCRIPTION_VOICE;
        }
      })(),
    },
    USE_EMBEDDED_ACTIVITIES: {
      title: text.USE_EMBEDDED_ACTIVITIES,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION_CATEGORY;
          case 'GUILD_FORUM':
          case 'GUILD_MEDIA':
            return text.ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION_THREADS;
          default:
            return text.ROLE_PERMISSIONS_USE_EMBEDDED_ACTIVITIES_DESCRIPTION_CHANNEL;
        }
      })(),
    },
    USE_EXTERNAL_APPS: {
      title: text.USE_EXTERNAL_APPS,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_USE_EXTERNAL_APPS_DESCRIPTION_CATEGORY;
          case 'GUILD_FORUM':
          case 'GUILD_MEDIA':
            return text.ROLE_PERMISSIONS_USE_EXTERNAL_APPS_DESCRIPTION_THREADS;
          default:
            return text.ROLE_PERMISSIONS_USE_EXTERNAL_APPS_DESCRIPTION_CHANNEL;
        }
      })(),
    },
    USE_SOUNDBOARD: {
      title: text.USE_SOUNDBOARD,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_USE_SOUNDBOARD_DESCRIPTION_CATEGORY(SOUNDBOARD_ARTICLE_URL);
          default:
            return text.ROLE_PERMISSIONS_USE_SOUNDBOARD_DESCRIPTION_VOICE(SOUNDBOARD_ARTICLE_URL);
        }
      })(),
    },
    USE_EXTERNAL_SOUNDS: {
      title: text.USE_EXTERNAL_SOUNDS,
      description: text.ROLE_PERMISSIONS_USE_EXTERNAL_SOUNDS_DESCRIPTION,
    },
    USE_VAD: {
      title: text.USE_VAD,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_USE_VAD_DESCRIPTION_CATEGORY;
          case 'GUILD_STAGE_VOICE':
            return text.ROLE_PERMISSIONS_USE_VAD_DESCRIPTION_STAGE;
          default:
            return text.ROLE_PERMISSIONS_USE_VAD_DESCRIPTION_VOICE;
        }
      })(),
    },
    PRIORITY_SPEAKER: {
      title: text.PRIORITY_SPEAKER,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_PRIORITY_SPEAKER_DESCRIPTION_CATEGORY(onPriorityKeybindClick);
          default:
            return text.ROLE_PERMISSIONS_PRIORITY_SPEAKER_DESCRIPTION_VOICE(onPriorityKeybindClick);
        }
      })(),
    },
    MUTE_MEMBERS: {
      title: text.MUTE_MEMBERS,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION_CATEGORY;
          case 'GUILD_STAGE_VOICE':
            return text.ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION_STAGE;
          default:
            return text.ROLE_PERMISSIONS_MUTE_MEMBERS_DESCRIPTION_VOICE;
        }
      })(),
    },
    DEAFEN_MEMBERS: {
      title: text.DEAFEN_MEMBERS,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_DEAFEN_MEMBERS_DESCRIPTION_CATEGORY;
          default:
            return text.ROLE_PERMISSIONS_DEAFEN_MEMBERS_DESCRIPTION_VOICE;
        }
      })(),
    },
    MOVE_MEMBERS: {
      title: text.MOVE_MEMBERS,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION_CATEGORY;
          case 'GUILD_STAGE_VOICE':
            return text.ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION_STAGE;
          default:
            return text.ROLE_PERMISSIONS_MOVE_MEMBERS_DESCRIPTION_VOICE;
        }
      })(),
    },
    REQUEST_TO_SPEAK: {
      title: text.REQUEST_TO_SPEAK,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_REQUEST_TO_SPEAK_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_REQUEST_TO_SPEAK_DESCRIPTION_STAGE,
    },
    MANAGE_THREADS: {
      title: threadsOnly
        ? text.MANAGE_FORUM_POSTS
        : type === 'GUILD_CATEGORY'
          ? text.MANAGE_THREADS_AND_FORUM_POSTS
          : text.MANAGE_THREADS,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_MANAGE_THREADS_AND_FORUMS_DESCRIPTION_CATEGORY;
          case 'GUILD_FORUM':
          case 'GUILD_MEDIA':
            return text.ROLE_PERMISSIONS_MANAGE_THREADS_AND_FORUMS_DESCRIPTION_TEXT;
          default:
            return text.ROLE_PERMISSIONS_MANAGE_THREADS_DESCRIPTION_TEXT;
        }
      })(),
    },
    CREATE_PUBLIC_THREADS: {
      title: text.CREATE_PUBLIC_THREADS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_CREATE_PUBLIC_THREADS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_CREATE_PUBLIC_THREADS_DESCRIPTION_TEXT,
    },
    CREATE_PRIVATE_THREADS: {
      title: text.CREATE_PRIVATE_THREADS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_CREATE_PRIVATE_THREADS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_CREATE_PRIVATE_THREADS_DESCRIPTION_TEXT,
    },
    SEND_MESSAGES_IN_THREADS: {
      title: threadsOnly
        ? text.SEND_MESSAGES_IN_FORUM_POSTS
        : type === 'GUILD_CATEGORY'
          ? text.SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS
          : text.SEND_MESSAGES_IN_THREADS,
      description: (() => {
        switch (type) {
          case 'GUILD_CATEGORY':
            return text.ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS_DESCRIPTION_CATEGORY;
          case 'GUILD_FORUM':
          case 'GUILD_MEDIA':
            return text.ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_AND_FORUM_POSTS_DESCRIPTION_TEXT;
          default:
            return text.ROLE_PERMISSIONS_SEND_MESSAGES_IN_THREADS_DESCRIPTION_TEXT;
        }
      })(),
    },
    MANAGE_EVENTS: {
      title: text.MANAGE_EVENTS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_MANAGE_EVENTS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_MANAGE_EVENTS_DESCRIPTION_CHANNEL,
    },
    CREATE_EVENTS: {
      title: text.CREATE_EVENTS,
      description:
        type === 'GUILD_CATEGORY'
          ? text.ROLE_PERMISSIONS_CREATE_EVENTS_DESCRIPTION_CATEGORY
          : text.ROLE_PERMISSIONS_CREATE_EVENTS_DESCRIPTION_CHANNEL,
    },
    SET_VOICE_CHANNEL_STATUS: {
      title: text.VOICE_CHANNEL_STATUS_PERMISSION_TITLE,
      description: text.VOICE_CHANNEL_STATUS_PERMISSION_DESCRIPTION,
    },
  };
};

const ELEVATED = new Set<DiscordPermissionName>(DISCORD_ELEVATED_PERMISSIONS);

const TEXT_CHANNEL_PERMISSIONS: DiscordPermissionName[] = [
  'SEND_MESSAGES',
  'SEND_MESSAGES_IN_THREADS',
  'CREATE_PUBLIC_THREADS',
  'CREATE_PRIVATE_THREADS',
  'EMBED_LINKS',
  'ATTACH_FILES',
  'ADD_REACTIONS',
  'USE_EXTERNAL_EMOJIS',
  'USE_EXTERNAL_STICKERS',
  'USE_EXTERNAL_SOUNDS',
  'MENTION_EVERYONE',
  'MANAGE_MESSAGES',
  'PIN_MESSAGES',
  'MANAGE_OFFICIAL_MESSAGES',
  'BYPASS_SLOWMODE',
  'MANAGE_THREADS',
  'READ_MESSAGE_HISTORY',
  'SEND_TTS_MESSAGES',
  'SEND_VOICE_MESSAGES',
  'SEND_POLLS',
];

const VOICE_CHANNEL_PERMISSIONS: DiscordPermissionName[] = [
  'CONNECT',
  'SPEAK',
  'STREAM',
  'USE_SOUNDBOARD',
  'USE_EXTERNAL_SOUNDS',
  'USE_VAD',
  'PRIORITY_SPEAKER',
  'MUTE_MEMBERS',
  'DEAFEN_MEMBERS',
  'MOVE_MEMBERS',
  'SET_VOICE_CHANNEL_STATUS',
];

const VOICE_CHANNEL_CHAT_PERMISSIONS: DiscordPermissionName[] = [
  'SEND_MESSAGES',
  'EMBED_LINKS',
  'ATTACH_FILES',
  'ADD_REACTIONS',
  'USE_EXTERNAL_EMOJIS',
  'USE_EXTERNAL_STICKERS',
  'USE_EXTERNAL_SOUNDS',
  'MENTION_EVERYONE',
  'MANAGE_MESSAGES',
  'BYPASS_SLOWMODE',
  'READ_MESSAGE_HISTORY',
  'SEND_TTS_MESSAGES',
  'SEND_VOICE_MESSAGES',
  'SEND_POLLS',
];

const makeSection = (
  texts: PermissionTexts,
  id: string,
  title: string,
  names: (DiscordPermissionName | false)[],
  description?: ReactNode,
): PermissionSection => ({
  id,
  title,
  description,
  permissions: names
    .filter((name): name is DiscordPermissionName => name !== false && texts[name] != null)
    .map((name): DiscordPermission => ({
      id: name,
      ...texts[name]!,
      flag: DiscordPermissionFlags[name],
      elevated: ELEVATED.has(name),
    })),
});

const getServerPermissionSections = (
  text: PermissionsI18n,
  options: DiscordPermissionSectionsOptions,
): PermissionSection[] => {
  const { community = true, creatorMonetization = false } = options;
  const texts = getServerPermissionTexts(text, options);
  return [
    makeSection(texts, 'general', text.ROLE_PERMISSIONS_SECTION_GENERAL_GUILD, [
      'VIEW_CHANNEL',
      'MANAGE_CHANNELS',
      'MANAGE_ROLES',
      'CREATE_GUILD_EXPRESSIONS',
      'MANAGE_GUILD_EXPRESSIONS',
      'VIEW_AUDIT_LOG',
      community && 'VIEW_GUILD_ANALYTICS',
      creatorMonetization && 'VIEW_CREATOR_MONETIZATION_ANALYTICS',
      'MANAGE_WEBHOOKS',
      'MANAGE_GUILD',
    ]),
    makeSection(texts, 'membership', text.ROLE_PERMISSIONS_SECTION_MEMBERSHIP, [
      'CREATE_INSTANT_INVITE',
      'CHANGE_NICKNAME',
      'MANAGE_NICKNAMES',
      'KICK_MEMBERS',
      'BAN_MEMBERS',
      'MODERATE_MEMBERS',
    ]),
    makeSection(texts, 'text', text.ROLE_PERMISSIONS_SECTION_TEXT, TEXT_CHANNEL_PERMISSIONS),
    makeSection(texts, 'voice', text.ROLE_PERMISSIONS_SECTION_VOICE, VOICE_CHANNEL_PERMISSIONS),
    makeSection(texts, 'apps', text.ROLE_PERMISSIONS_SECTION_APPS, [
      'USE_APPLICATION_COMMANDS',
      'USE_EMBEDDED_ACTIVITIES',
      'USE_EXTERNAL_APPS',
    ]),
    ...(community ? [makeSection(texts, 'stage', text.ROLE_PERMISSIONS_SECTION_STAGE, ['REQUEST_TO_SPEAK'])] : []),
    makeSection(texts, 'events', text.ROLE_PERMISSIONS_SECTION_GUILD_EVENTS, ['CREATE_EVENTS', 'MANAGE_EVENTS']),
    makeSection(texts, 'advanced', text.ROLE_PERMISSIONS_SECTION_ADVANCED, ['ADMINISTRATOR']),
  ];
};

const getChannelPermissionSections = (
  text: PermissionsI18n,
  type: DiscordChannelType,
  options: DiscordPermissionSectionsOptions,
): PermissionSection[] => {
  const { community = true, stageVideo = true, onSetUpAutomod } = options;
  const texts = getChannelPermissionTexts(text, type, options.everyone ?? false, options);
  const general = (title: string, webhooks = true) =>
    makeSection(texts, 'general', title, [
      'VIEW_CHANNEL',
      'MANAGE_CHANNELS',
      'MANAGE_ROLES',
      webhooks && 'MANAGE_WEBHOOKS',
    ]);
  const membership = makeSection(texts, 'membership', text.ROLE_PERMISSIONS_SECTION_MEMBERSHIP, [
    'CREATE_INSTANT_INVITE',
  ]);
  const textSection = (title: string, privateThreads: boolean, createThreads: boolean, description?: ReactNode) =>
    makeSection(
      texts,
      'text',
      title,
      TEXT_CHANNEL_PERMISSIONS.filter(
        (name) =>
          (name !== 'CREATE_PRIVATE_THREADS' || (privateThreads && createThreads)) &&
          (name !== 'CREATE_PUBLIC_THREADS' || createThreads),
      ),
      description,
    );
  const voice = makeSection(texts, 'voice', text.ROLE_PERMISSIONS_SECTION_VOICE, VOICE_CHANNEL_PERMISSIONS);
  const voiceChat = makeSection(
    texts,
    'voice-chat',
    text.ROLE_PERMISSIONS_SECTION_VOICE_CHAT,
    VOICE_CHANNEL_CHAT_PERMISSIONS,
    onSetUpAutomod && text.ROLE_PERMISSIONS_SECTION_VOICE_CHAT_DESCRIPTION(onSetUpAutomod),
  );
  const apps = (activities = true) =>
    makeSection(texts, 'apps', text.ROLE_PERMISSIONS_SECTION_APPS, [
      'USE_APPLICATION_COMMANDS',
      activities && 'USE_EMBEDDED_ACTIVITIES',
      'USE_EXTERNAL_APPS',
    ]);
  const stage = makeSection(texts, 'stage', text.ROLE_PERMISSIONS_SECTION_STAGE, [
    'REQUEST_TO_SPEAK',
    'MENTION_EVERYONE',
  ]);
  const events = makeSection(texts, 'events', text.ROLE_PERMISSIONS_SECTION_GUILD_EVENTS, [
    'CREATE_EVENTS',
    'MANAGE_EVENTS',
  ]);

  switch (type) {
    case 'GUILD_CATEGORY':
      return [
        general(text.ROLE_PERMISSIONS_SECTION_GENERAL_CATEGORY),
        membership,
        textSection(text.ROLE_PERMISSIONS_SECTION_TEXT, true, true),
        voice,
        apps(),
        ...(community ? [stage] : []),
        events,
      ];
    case 'GUILD_VOICE':
      return [general(text.ROLE_PERMISSIONS_SECTION_GENERAL_CHANNEL), membership, voice, voiceChat, events, apps()];
    case 'GUILD_STAGE_VOICE':
      return [
        general(text.ROLE_PERMISSIONS_SECTION_GENERAL_CHANNEL, false),
        membership,
        makeSection(texts, 'voice', text.ROLE_PERMISSIONS_SECTION_VOICE, [
          'CONNECT',
          stageVideo && 'STREAM',
          'MUTE_MEMBERS',
          'MOVE_MEMBERS',
        ]),
        stage,
        events,
        voiceChat,
        apps(false),
      ];
    case 'GUILD_FORUM':
    case 'GUILD_MEDIA': {
      const media = type === 'GUILD_MEDIA';
      return [
        general(text.ROLE_PERMISSIONS_SECTION_GENERAL_CHANNEL),
        membership,
        textSection(
          media ? text.ROLE_PERMISSIONS_SECTION_MEDIA_CHANNEL : text.ROLE_PERMISSIONS_SECTION_FORUMS,
          false,
          false,
          onSetUpAutomod &&
            (media
              ? text.ROLE_PERMISSIONS_SECTION_MEDIA_CHANNEL_DESCRIPTION
              : text.ROLE_PERMISSIONS_SECTION_FORUMS_DESCRIPTION)(onSetUpAutomod),
        ),
        apps(),
      ];
    }
    default:
      return [
        general(text.ROLE_PERMISSIONS_SECTION_GENERAL_CHANNEL),
        membership,
        textSection(text.ROLE_PERMISSIONS_SECTION_TEXT, type !== 'GUILD_ANNOUNCEMENT', true),
        apps(),
      ];
  }
};

/**
 * Discord's permissions, titles, descriptions and sections as the client lists them: a role's server
 * permissions, or with `channelType`, a channel's overwrites. Each permission's id is its flag name.
 */
export const getDiscordPermissionSections = (
  options: DiscordPermissionSectionsOptions = {},
  text: PermissionsI18n = DEFAULT_PERMISSIONS_I18N,
): PermissionSection[] => {
  const sections =
    options.channelType != null
      ? getChannelPermissionSections(text, options.channelType, options)
      : getServerPermissionSections(text, options);
  if (options.verified) return sections;
  return sections.map((section) => ({
    ...section,
    permissions: section.permissions.filter((permission) => permission.id !== 'MANAGE_OFFICIAL_MESSAGES'),
  }));
};

/** Every Discord permission with its server-settings title, description and section. */
export const getDiscordPermissions = (text: PermissionsI18n = DEFAULT_PERMISSIONS_I18N): DiscordPermission[] => {
  const texts = getServerPermissionTexts(text, {});
  const sections = getServerPermissionSections(text, { creatorMonetization: true });
  return (Object.keys(DiscordPermissionFlags) as DiscordPermissionName[]).map((name) => ({
    id: name,
    ...texts[name]!,
    section: sections.find((section) => section.permissions.some((permission) => permission.id === name))
      ?.title as string,
    flag: DiscordPermissionFlags[name],
    elevated: ELEVATED.has(name),
  }));
};
