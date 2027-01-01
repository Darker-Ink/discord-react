import { Permissions } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import type { AuditTarget } from './types';

type PermissionName = keyof typeof Permissions;

type PermissionNames = Partial<Record<PermissionName, PlainMessage>>;

const NAMES: PermissionNames = {
  CreateInstantInvite: t.CREATE_INSTANT_INVITE,
  KickMembers: t.KICK_MEMBERS,
  BanMembers: t.BAN_MEMBERS,
  Administrator: t.ADMINISTRATOR,
  ManageChannels: t.MANAGE_CHANNELS,
  ManageGuild: t.MANAGE_SERVER,
  ViewGuildInsights: t.VIEW_GUILD_ANALYTICS,
  ChangeNickname: t.CHANGE_NICKNAME,
  ManageNicknames: t.MANAGE_NICKNAMES,
  ManageRoles: t.MANAGE_ROLES,
  ManageWebhooks: t.MANAGE_WEBHOOKS,
  CreateGuildExpressions: t.CREATE_EXPRESSIONS,
  ManageGuildExpressions: t.MANAGE_EXPRESSIONS,
  ViewAuditLog: t.VIEW_AUDIT_LOG,
  ViewChannel: t.ROLE_PERMISSIONS_VIEW_CHANNEL,
  SendMessages: t.SEND_MESSAGES,
  SendTTSMessages: t.SEND_TTS_MESSAGES,
  UseApplicationCommands: t.USE_APPLICATION_COMMANDS,
  ManageMessages: t.MANAGE_MESSAGES,
  EmbedLinks: t.EMBED_LINKS,
  AttachFiles: t.ATTACH_FILES,
  ReadMessageHistory: t.READ_MESSAGE_HISTORY,
  MentionEveryone: t.MENTION_EVERYONE,
  UseExternalEmojis: t.USE_EXTERNAL_EMOJIS,
  UseExternalStickers: t.USE_EXTERNAL_STICKERS,
  AddReactions: t.ADD_REACTIONS,
  Connect: t.CONNECT,
  Speak: t.SPEAK,
  MuteMembers: t.MUTE_MEMBERS,
  DeafenMembers: t.DEAFEN_MEMBERS,
  MoveMembers: t.MOVE_MEMBERS,
  UseVAD: t.USE_VAD,
  PrioritySpeaker: t.PRIORITY_SPEAKER,
  Stream: t.VIDEO,
  UseSoundboard: t.USE_SOUNDBOARD,
  UseExternalSounds: t.USE_EXTERNAL_SOUNDS,
  RequestToSpeak: t.REQUEST_TO_SPEAK,
  UseEmbeddedActivities: t.USE_EMBEDDED_ACTIVITIES,
  CreateEvents: t.CREATE_EVENTS,
  ManageEvents: t.MANAGE_EVENTS,
  CreatePublicThreads: t.CREATE_PUBLIC_THREADS,
  CreatePrivateThreads: t.CREATE_PRIVATE_THREADS,
  SendMessagesInThreads: t.SEND_MESSAGES_IN_THREADS,
  ManageThreads: t.MANAGE_THREADS,
  ModerateMembers: t.MODERATE_MEMBER,
  SetVoiceChannelStatus: t.VOICE_CHANNEL_STATUS_PERMISSION_TITLE,
  SendPolls: t.ROLE_PERMISSIONS_SEND_POLLS,
  SendVoiceMessages: t.ROLE_PERMISSIONS_SEND_VOICE_MESSAGE,
  UseExternalApps: t.ROLE_PERMISSIONS_USE_EXTERNAL_APPS,
  PinMessages: t.PIN_MESSAGES,
  BypassSlowmode: t.BYPASS_SLOWMODE,
  ManageOfficialMessages: t.ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES,
};

/** In one channel they're only about that one. */
const CHANNEL_NAMES: PermissionNames = {
  ManageChannels: t.MANAGE_CHANNEL,
  ViewChannel: t.VIEW_CHANNEL,
};

const toBits = (value: unknown) => BigInt(typeof value === 'string' ? value : 0);

/** The permissions that are in `value` and not in `other`. Both come as strings. */
export const getAddedPermissions = (value: unknown, other: unknown) => {
  const added = toBits(value) & ~toBits(other);

  return (Object.keys(Permissions) as PermissionName[]).filter((name) => added & Permissions[name]);
};

/** Undefined for ones that Discord doesn't name here. */
export const getPermissionName = (name: string, target: AuditTarget) => {
  const isOfChannel = target === 'channel' || target === 'channelOverwrite';
  const message = (isOfChannel ? CHANNEL_NAMES[name as PermissionName] : undefined) ?? NAMES[name as PermissionName];

  return message && intl.string(message);
};
