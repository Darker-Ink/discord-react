/**
 * Everything fixed that more than one part of the client uses, in one place: addresses, opcodes, flags, types and
 * limits. What Discord documents comes from discord-api-types, the rest is here. Numbers that only one file needs, like
 * a delay, stay in that file.
 */
import { ChannelType, MessageType, PermissionFlagsBits } from 'discord-api-types/v10';

export {
  ChannelFlags,
  ChannelType,
  GuildFeature,
  GuildMemberFlags as MemberFlags,
  GuildScheduledEventStatus as ScheduledEventStatus,
  MessageFlags,
  MessageType,
  ReactionType,
} from 'discord-api-types/v10';

// Time, in milliseconds

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** The first second of 2015. Ids count from here. */
export const DISCORD_EPOCH = 1_420_070_400_000;

/** `setTimeout` runs right away when it gets more. */
export const LONGEST_TIMEOUT = 2 ** 31 - 1;

// Addresses

/** The API and gateway version the web client uses. */
export const API_VERSION = 9;

/** Stands for the user in routes, and for their direct messages where a server's id goes. */
export const ME = '@me';

/** The key of the settings for direct messages. */
export const DIRECT_MESSAGES = ME;

// Gateway

export const Opcode = {
  Dispatch: 0,
  Heartbeat: 1,
  Identify: 2,
  PresenceUpdate: 3,
  VoiceStateUpdate: 4,
  Resume: 6,
  Reconnect: 7,
  RequestGuildMembers: 8,
  InvalidSession: 9,
  Hello: 10,
  HeartbeatAck: 11,
  CallConnect: 13,
  RequestForumUnreads: 28,
  RequestSoundboardSounds: 31,
  RequestLastMessages: 34,
  SearchRecentMembers: 35,
  GuildSubscriptionsBulk: 37,
  GuildChannelsResync: 38,
  RequestChannelMemberCount: 39,

  /** What the web client sends in place of a plain heartbeat. */
  QosHeartbeat: 40,

  RequestChannelInfo: 43,
} as const;

/**
 * What changes for each is explained in https://docs.discord.food/gateway/using-gateway#gateway-capabilities.
 * `gateway/normalize` handles the shapes these give, so change them together.
 */
export const Capabilities = {
  LazyUserNotes: 1 << 0,
  VersionedReadStates: 1 << 2,
  VersionedUserGuildSettings: 1 << 3,
  DedupeUserObjects: 1 << 4,
  PrioritizedReadyPayload: 1 << 5,
  MultipleGuildExperimentPopulations: 1 << 6,
  NonChannelReadStates: 1 << 7,
  AuthTokenRefresh: 1 << 8,
  UserSettingsProto: 1 << 9,
  ClientStateV2: 1 << 10,
  AutoCallConnect: 1 << 12,
  DebounceMessageReactions: 1 << 13,
  PassiveGuildUpdateV2: 1 << 14,

  /** Channels the user can't see arrive without a name and with the flag `ChannelObfuscated`. */
  ChannelObfuscation: 1 << 15,

  /** Not documented. The web client has it on. */
  Unknown17: 1 << 17,

  DebouncePollVotes: 1 << 19,
  DebounceVoiceStates: 1 << 20,
} as const;

export const CloseCode = {
  /** Our own, for when heartbeats aren't answered. Codes under 2000 would end the session. */
  ConnectionLost: 4000,

  AuthenticationFailed: 4004,
} as const;

// API errors

/** The ones that are handled in a special way. https://docs.discord.food/topics/errors#json-error-codes */
export const ErrorCode = {
  AccountScheduledForDeletion: 20011,
  AccountDisabled: 20013,
  Unauthorized: 40001,
  PhoneVerificationRequired: 70007,
} as const;

// Channels

/** Every kind of thread. */
export const THREAD_TYPES: ReadonlySet<ChannelType> = new Set([
  ChannelType.AnnouncementThread,
  ChannelType.PublicThread,
  ChannelType.PrivateThread,
]);

/** DMs and group DMs. */
export const PRIVATE_CHANNEL_TYPES: ReadonlySet<ChannelType> = new Set([ChannelType.DM, ChannelType.GroupDM]);

export const VOCAL_CHANNEL_TYPES: ReadonlySet<ChannelType> = new Set([
  ChannelType.GuildVoice,
  ChannelType.GuildStageVoice,
]);

/** Channels that only have threads in them. */
export const FORUM_CHANNEL_TYPES: ReadonlySet<ChannelType> = new Set([ChannelType.GuildForum, ChannelType.GuildMedia]);

/** Channels that show messages when they're opened. */
export const TEXT_CHANNEL_TYPES: ReadonlySet<ChannelType> = new Set([
  ...THREAD_TYPES,
  ...PRIVATE_CHANNEL_TYPES,
  ...VOCAL_CHANNEL_TYPES,
  ChannelType.GuildText,
  ChannelType.GuildAnnouncement,
]);

/** What makes a sound in a thread. Without one of these it's what its channel does. */
export const ThreadMemberFlags = {
  AllMessages: 1 << 1,
  OnlyMentions: 1 << 2,
  Nothing: 1 << 3,
} as const;

/** The groups of a member list for people without a role that's shown separately. */
export const MemberGroupId = {
  Online: 'online',
  Offline: 'offline',
} as const;

// Messages

/** The ones that show another message above their own. */
export const MESSAGE_TYPES_WITH_REFERENCE: ReadonlySet<MessageType> = new Set([
  MessageType.Reply,
  MessageType.ThreadStarterMessage,
  MessageType.ContextMenuCommand,
]);

// Permissions

export const Permissions = {
  ...PermissionFlagsBits,

  /** Not in discord-api-types yet. */
  ManageOfficialMessages: 1n << 53n,
} as const;

/** In servers that ask moderators for two-factor authentication, these don't work without it. */
export const ELEVATED_PERMISSIONS =
  Permissions.KickMembers |
  Permissions.BanMembers |
  Permissions.Administrator |
  Permissions.ManageChannels |
  Permissions.ManageGuild |
  Permissions.ManageRoles |
  Permissions.ManageMessages |
  Permissions.ManageThreads |
  Permissions.ModerateMembers;

// Users

export const RelationshipType = {
  None: 0,
  Friend: 1,
  Blocked: 2,
  IncomingRequest: 3,
  OutgoingRequest: 4,
  Implicit: 5,
} as const;

/** `premium_type` of an account. Classic is what Nitro was at first, some people still have it. */
export const NitroType = {
  None: 0,
  Classic: 1,
  Nitro: 2,
  Basic: 3,
} as const;

// Notifications and unreads

export const NotificationLevel = {
  AllMessages: 0,
  OnlyMentions: 1,
  Nothing: 2,
  Inherit: 3,
} as const;

export const ChannelOverrideFlags = {
  UnreadsOnlyMentions: 1 << 9,
  UnreadsAllMessages: 1 << 10,
  OptInEnabled: 1 << 12,
} as const;

export const GuildSettingsFlags = {
  UnreadsAllMessages: 1 << 11,
  UnreadsOnlyMentions: 1 << 12,
  OptInChannelsOff: 1 << 13,
  OptInChannelsOn: 1 << 14,
} as const;

export const ReadStateType = {
  Channel: 0,
  GuildEvent: 1,
  NotificationCenter: 2,
  GuildHome: 3,
  GuildOnboardingQuestion: 4,
  MessageRequests: 5,
} as const;
