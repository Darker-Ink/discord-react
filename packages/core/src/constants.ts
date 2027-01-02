/**
 * Everything fixed that more than one part of the client uses, in one place: addresses, opcodes, flags, types and
 * limits. What Discord documents comes from discord-api-types, the rest is here. Numbers that only one file needs, like
 * a delay, stay in that file.
 */
import { ChannelType, GuildFeature, MessageType, PermissionFlagsBits } from 'discord-api-types/v10';
import { route, type Path } from '@core/lib/route';

export {
  ActivityFlags,
  ActivityType,
  BaseThemeType as BaseTheme,
  ChannelFlags,
  ChannelType,
  ForumLayoutType as ForumLayout,
  GuildFeature,
  GuildMemberFlags as MemberFlags,
  GuildScheduledEventStatus as ScheduledEventStatus,
  MessageActivityType,
  MessageFlags,
  MessageType,
  ReactionType,
  StageInstancePrivacyLevel as StagePrivacyLevel,
  MessageReferenceType as ReferenceType,
  UserFlags,
  SortOrderType as ForumSortOrder,
} from 'discord-api-types/v10';

export {
  PreloadedUserSettings_DmSpamFilterV2 as DmSpamFilter,
  PreloadedUserSettings_ExplicitContentRedaction as ContentRedaction,
  PreloadedUserSettings_GuildActivityStatusRestrictionDefaultV2 as ActivityRestriction,
  PreloadedUserSettings_InboxTab as InboxTab,
  PreloadedUserSettings_ProfileVisibility as ProfileVisibility,
  PreloadedUserSettings_ReactionNotificationType as ReactionNotifications,
  PreloadedUserSettings_SlayerSDKReceiveInGameDMs as InGameDms,
  PreloadedUserSettings_TimestampHourCycle as HourCycle,
  PreloadedUserSettings_UIDensity as UIDensity,
} from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';

// Time, in milliseconds

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** For what the API counts in seconds, like how long an invite works. */
export const SecondsIn = {
  Minute: 60,
  Hour: 60 * 60,
  Day: 24 * 60 * 60,
};

/** The first second of 2015. Ids count from here. */
export const DISCORD_EPOCH = 1_420_070_400_000;

/** `setTimeout` runs right away when it gets more. */
export const LONGEST_TIMEOUT = 2 ** 31 - 1;

// Sizes, in bytes

export const MEGABYTE = 1024 * 1024;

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

  /** Asks Discord to check the voice server, when the connection to it was lost. `StreamPing` is the same for a stream. */
  VoiceServerPing: 5,

  Resume: 6,
  Reconnect: 7,
  RequestGuildMembers: 8,
  InvalidSession: 9,
  Hello: 10,
  HeartbeatAck: 11,
  CallConnect: 13,
  StreamCreate: 18,
  StreamDelete: 19,
  StreamWatch: 20,
  StreamPing: 21,
  StreamSetPaused: 22,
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

// API routes

/** What moderators can do with AutoMod's message about another one. Everyone who reads it sees that it was done. */
export const AutomodAlertAction = {
  SetCompleted: 1,
  UnsetCompleted: 2,
  DeleteMessage: 3,
  ReportIssues: 4,
} as const;

export type AutomodAlertAction = (typeof AutomodAlertAction)[keyof typeof AutomodAlertAction];

/**
 * Every path of the API, without the version. Use them with `rest`. Where a user's id can go, `ME` often works too.
 */
export const Routes = {
  experiments: '/experiments',

  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    register: '/auth/register',
    registerPhone: '/auth/register/phone',
    locationMetadata: '/auth/location-metadata',
    checkPassword: '/auth/password/validate',
    isUsernameTaken: '/unique-username/username-attempt-unauthed',
    suggestUsername: '/unique-username/username-suggestions-unauthed',

    /** The two-factor step of a login. */
    verifyMfa: (method: string) => route`/auth/mfa/${method}`,

    sendMfaSms: '/auth/mfa/sms/send',

    /** Two-factor checks when already logged in. */
    finishMfa: '/mfa/finish',

    oneTimeLogin: '/auth/one-time-login',
    startPasskeyLogin: '/auth/passwordless/start',

    /** For a passkey that the browser suggests in the field for the name. */
    startPasskeySuggestion: '/auth/conditional/start',

    finishPasskeyLogin: '/auth/conditional/finish',
    remoteAuthLogin: '/users/@me/remote-auth/login',
    forgotPassword: '/auth/forgot',
    resetPassword: '/auth/reset',
    authorizeLocation: '/auth/authorize-ip',
    verifyEmail: '/auth/verify',

    /** Undoes a change of the email or password with the link that was mailed about it. */
    revertAccount: '/auth/revert',

    resendVerificationEmail: '/auth/verify/resend',
    backupCodesChallenge: '/auth/verify/view-backup-codes-challenge',
    verifyPhone: '/phone-verifications/verify',
    resendPhoneCode: '/phone-verifications/resend',
    sessions: '/auth/sessions',
    logoutSessions: '/auth/sessions/logout',
  },

  /** The user's own account. */
  me: {
    root: '/users/@me',
    profile: '/users/@me/profile',
    disable: '/users/@me/disable',
    delete: '/users/@me/delete',

    /** The address and the code it's confirmed with. */
    email: '/users/@me/email',

    verifyEmailCode: '/users/@me/email/verify-code',
    emailSettings: '/users/@me/email-settings',

    username: '/users/@me/pomelo',
    isUsernameTaken: '/users/@me/pomelo-attempt',
    suggestUsernames: '/users/@me/pomelo-suggestions',

    phone: '/users/@me/phone',
    verifyPhone: '/users/@me/phone/verify',
    reverifyPhone: '/users/@me/phone/reverify',

    enableTotp: '/users/@me/mfa/totp/enable',
    disableTotp: '/users/@me/mfa/totp/disable',
    enableMfaSms: '/users/@me/mfa/sms/enable',
    disableMfaSms: '/users/@me/mfa/sms/disable',
    backupCodes: '/users/@me/mfa/codes-verification',
    securityKeys: '/users/@me/mfa/webauthn/credentials',
    securityKey: (keyId: string) => route`/users/@me/mfa/webauthn/credentials/${keyId}`,

    avatars: '/users/@me/avatars',
    avatar: (avatarId: string) => route`/users/@me/avatars/${avatarId}`,
    serverTag: '/users/@me/clan',
    consent: '/users/@me/consent',
    agreements: '/users/@me/agreements',

    /** Copies of the user's data. */
    dataRequests: '/users/@me/harvest',

    widgets: '/users/@me/widgets',
    badgeSettings: '/users/@me/badges/settings',
    ackBadge: (badgeId: number) => route`/users/@me/badges/${String(badgeId)}/acknowledge`,
    suggestedGames: '/users/@me/widgets/suggested-games',

    /** What the user has seen of someone else's profile. */
    profileReadState: (userId: string) => route`/users/@me/profile-read-states/${userId}`,

    settingsProto: (type: number) => route`/users/@me/settings-proto/${type}`,
    notificationSettings: '/users/@me/notification-settings',
    notificationSnapshots: '/users/@me/notification-settings/snapshots',
    notificationSnapshot: (snapshotId: string) => route`/users/@me/notification-settings/snapshots/${snapshotId}`,

    restoreNotificationSnapshot: (snapshotId: string) => {
      return route`/users/@me/notification-settings/snapshots/${snapshotId}/restore-guilds`;
    },

    guild: (guildId: string) => route`/users/@me/guilds/${guildId}`,
    guildSettings: (guildId: string) => route`/users/@me/guilds/${guildId}/settings`,
    allGuildSettings: '/users/@me/guilds/settings',
    joinRequestGuilds: '/users/@me/join-request-guilds',
    applicationCommands: '/users/@me/application-command-index',

    /** Games that were bought on Discord, or that it gave away. */
    library: '/users/@me/library',

    libraryEntry: (applicationId: string, branchId: string) => route`/users/@me/library/${applicationId}/${branchId}`,

    connections: '/users/@me/connections',
    connection: (type: string, id: string) => route`/users/@me/connections/${type}/${id}`,
    refreshConnection: (type: string, id: string) => route`/users/@me/connections/${type}/${id}/refresh`,
    connectionToken: (type: string, id: string) => route`/users/@me/connections/${type}/${id}/access-token`,

    /** What apps say about the user, for roles that ask for it. */
    roleConnections: '/users/@me/applications/role-connections',

    applicationIdentity: (applicationId: string, identityId: string) => {
      return route`/users/@me/application-identities/${applicationId}/${identityId}/config`;
    },

    notes: '/users/@me/notes',
    note: (userId: string) => route`/users/@me/notes/${userId}`,

    mentions: '/users/@me/mentions',
    mention: (messageId: string) => route`/users/@me/mentions/${messageId}`,
    savedMessages: '/users/@me/saved-messages',
    bookmarks: '/users/@me/saved-messages/bookmarks',

    savedMessage: (channelId: string, messageId: string) => {
      return route`/users/@me/saved-messages/${channelId}/${messageId}`;
    },

    scheduledMessages: '/users/@me/scheduled-messages',
    scheduledMessage: (id: string) => route`/users/@me/scheduled-messages/${id}`,
    sendScheduledMessage: (id: string) => route`/users/@me/scheduled-messages/${id}/send`,
    searchMessages: '/users/@me/messages/search/tabs',

    scheduledEvents: '/users/@me/scheduled-events',
    friendInvites: '/users/@me/invites',
    userAffinities: '/users/@me/affinities/v2/users',
    guildAffinities: '/users/@me/affinities/guilds',
    channelAffinities: '/users/@me/affinities/v2/channels',

    notificationCenter: '/users/@me/notification-center/items',
    notificationCenterItem: (itemId: string) => route`/users/@me/notification-center/items/${itemId}`,
    ackNotificationCenterItem: (itemId: string) => route`/users/@me/notification-center/items/${itemId}/ack`,
    ackNotificationCenter: '/users/@me/notification-center/items/bulk-ack',

    /** For read states that aren't a channel's. */
    ackReadState: (type: number, entityId: string) => route`/users/@me/${type}/${entityId}/ack`,
  },

  users: {
    root: (userId: string) => route`/users/${userId}`,
    profile: (userId: string) => route`/users/${userId}/profile`,

    badges: (userId: string) => route`/users/${userId}/badges`,
    badge: (userId: string, badgeId: number) => route`/users/${userId}/badges/${String(badgeId)}`,

    /** Their accounts in apps and games. */
    applicationIdentities: (userId: string) => route`/users/${userId}/application-identities`,

    subscribeToActivities: '/users/@me/activities/subscribe',

    activityMetadata: (userId: string, sessionId: string, activityId: string) => {
      return route`/users/${userId}/sessions/${sessionId}/activities/${activityId}/metadata`;
    },
  },

  relationships: {
    all: '/users/@me/relationships',
    bulk: '/users/@me/relationships/bulk',
    root: (userId: string) => route`/users/@me/relationships/${userId}`,
    ignore: (userId: string) => route`/users/@me/relationships/${userId}/ignore`,
    of: (userId: string) => route`/users/${userId}/relationships`,

    /** Friends that were made in a game. */
    inGame: (userId: string, applicationId: string) => route`/users/@me/game-relationships/${userId}/${applicationId}`,

    suggestions: '/friend-suggestions',
    suggestion: (userId: string) => route`/friend-suggestions/${userId}`,
  },

  /** DMs and group DMs. What works in every channel is in `channels`. */
  privateChannels: {
    all: '/users/@me/channels',
    groupWithOne: '/users/@me/channels/group-dm-shell',
    leaveBulk: '/users/@me/channels/bulk-leave',
    withUser: (userId: string) => route`/users/@me/dms/${userId}`,
    recipients: (channelId: string) => route`/channels/${channelId}/recipients`,

    /** With `ME` it's for message requests. */
    recipient: (channelId: string, userId: string) => route`/channels/${channelId}/recipients/${userId}`,

    rejectRequests: '/channels/recipients/@me/batch-reject',
    requestData: '/users/@me/message-requests/supplemental-data',
    call: (channelId: string) => route`/channels/${channelId}/call`,
    ring: (channelId: string) => route`/channels/${channelId}/call/ring`,
    stopRinging: (channelId: string) => route`/channels/${channelId}/call/stop-ringing`,
    ackSafetyWarnings: (channelId: string) => route`/channels/${channelId}/safety-warnings/ack`,
    ackBlockedUserWarning: (channelId: string) => route`/channels/${channelId}/blocked-user-warning-dismissal`,
  },

  channels: {
    root: (channelId: string) => route`/channels/${channelId}`,
    typing: (channelId: string) => route`/channels/${channelId}/typing`,

    overwrite: (channelId: string, overwriteId: string) => {
      return route`/channels/${channelId}/permissions/${overwriteId}`;
    },

    invites: (channelId: string) => route`/channels/${channelId}/invites`,
    webhooks: (channelId: string) => route`/channels/${channelId}/webhooks`,
    integration: (channelId: string, id: string) => route`/channels/${channelId}/integrations/${id}`,
    followers: (channelId: string) => route`/channels/${channelId}/followers`,
    followerStats: (channelId: string) => route`/channels/${channelId}/follower-stats`,
    followerMessageStats: (channelId: string) => route`/channels/${channelId}/follower-message-stats`,
    tags: (channelId: string) => route`/channels/${channelId}/tags`,
    tag: (channelId: string, tagId: string) => route`/channels/${channelId}/tags/${tagId}`,
    voiceEffects: (channelId: string) => route`/channels/${channelId}/voice-channel-effects`,
    voiceStatus: (channelId: string) => route`/channels/${channelId}/voice-status`,
    playSound: (channelId: string) => route`/channels/${channelId}/send-soundboard-sound`,
    playEntranceSound: (channelId: string) => route`/channels/${channelId}/custom-call-sounds`,
    linkedLobby: (channelId: string) => route`/channels/${channelId}/linked-lobby`,
    applicationCommands: (channelId: string) => route`/channels/${channelId}/application-command-index`,
  },

  messages: {
    all: (channelId: string) => route`/channels/${channelId}/messages`,
    root: (channelId: string, messageId: string) => route`/channels/${channelId}/messages/${messageId}`,

    /** The last messages of many channels. */
    previews: '/channels/preload-messages',

    greet: (channelId: string) => route`/channels/${channelId}/greet`,

    crosspost: (channelId: string, messageId: string) => {
      return route`/channels/${channelId}/messages/${messageId}/crosspost`;
    },

    attachments: (channelId: string) => route`/channels/${channelId}/attachments`,

    /** The name has a folder in it. */
    attachment: (uploadName: string) =>
      `/attachments/${uploadName.split('/').map(encodeURIComponent).join('/')}` as Path,

    refreshUrls: '/attachments/refresh-urls',

    /** Asks Discord to look for sensitive media. */
    scanMedia: (channelId: string) => route`/channels/${channelId}/explicit-media`,

    /** The same for messages of many channels. */
    scanAllMedia: '/messages/explicit-media',

    reportFalsePositive: '/attachments/report-false-positive',
    reportOwnFalsePositive: '/attachments/sender-report-false-positive',

    pins: (channelId: string) => route`/channels/${channelId}/messages/pins`,
    pin: (channelId: string, messageId: string) => route`/channels/${channelId}/messages/pins/${messageId}`,

    reactions: (channelId: string, messageId: string) => {
      return route`/channels/${channelId}/messages/${messageId}/reactions`;
    },

    /** `emoji` is `name:id`, or the emoji itself. */
    reaction: (channelId: string, messageId: string, emoji: string) => {
      return route`/channels/${channelId}/messages/${messageId}/reactions/${emoji}`;
    },

    userReaction: (channelId: string, messageId: string, emoji: string, userId: string, type?: number) => {
      const reaction = route`/channels/${channelId}/messages/${messageId}/reactions/${emoji}`;

      return type === undefined ? (`${reaction}/${userId}` as Path) : (`${reaction}/${type}/${userId}` as Path);
    },

    vote: (channelId: string, messageId: string) => route`/channels/${channelId}/polls/${messageId}/answers/@me`,

    voters: (channelId: string, messageId: string, answerId: number) => {
      return route`/channels/${channelId}/polls/${messageId}/answers/${answerId}`;
    },

    endPoll: (channelId: string, messageId: string) => route`/channels/${channelId}/polls/${messageId}/expire`,

    interactions: '/interactions',

    interactionData: (channelId: string, messageId: string) => {
      return route`/channels/${channelId}/messages/${messageId}/interaction-data`;
    },

    searchChannel: (channelId: string) => route`/channels/${channelId}/messages/search`,
    searchGuild: (guildId: string) => route`/guilds/${guildId}/messages/search`,
    searchChannelTabs: (channelId: string) => route`/channels/${channelId}/messages/search/tabs`,
    searchGuildTabs: (guildId: string) => route`/guilds/${guildId}/messages/search/tabs`,
  },

  readStates: {
    message: (channelId: string, messageId: string) => route`/channels/${channelId}/messages/${messageId}/ack`,
    channel: (channelId: string) => route`/channels/${channelId}/messages/ack`,
    pins: (channelId: string) => route`/channels/${channelId}/pins/ack`,
    bulk: '/read-states/ack-bulk',

    guildFeature: (guildId: string, type: number, entityId: string) => {
      return route`/guilds/${guildId}/ack/${type}/${entityId}`;
    },
  },

  threads: {
    all: (channelId: string) => route`/channels/${channelId}/threads`,

    /** By id, without knowing their channels. */
    bulk: '/threads/bulk',

    fromMessage: (channelId: string, messageId: string) => {
      return route`/channels/${channelId}/messages/${messageId}/threads`;
    },

    search: (channelId: string) => route`/channels/${channelId}/threads/search`,

    /** The first message of each post in a forum. */
    postData: (channelId: string) => route`/channels/${channelId}/post-data`,

    archived: (channelId: string, visibility: 'public' | 'private') => {
      return route`/channels/${channelId}/threads/archived/${visibility}`;
    },

    ownArchived: (channelId: string) => route`/channels/${channelId}/users/@me/threads/archived/private`,
    member: (threadId: string, userId: string) => route`/channels/${threadId}/thread-members/${userId}`,
    ownSettings: (threadId: string) => route`/channels/${threadId}/thread-members/@me/settings`,
  },

  guilds: {
    all: '/guilds',
    root: (guildId: string) => route`/guilds/${guildId}`,
    delete: (guildId: string) => route`/guilds/${guildId}/delete`,
    basic: (guildId: string) => route`/guilds/${guildId}/basic`,
    preview: (guildId: string) => route`/guilds/${guildId}/preview`,
    channels: (guildId: string) => route`/guilds/${guildId}/channels`,

    /** What people who aren't in it see. */
    profile: (guildId: string) => route`/guilds/${guildId}/profile`,

    /** The games that its members play the most. */
    topGames: (guildId: string) => route`/guilds/${guildId}/top-games`,

    topReadChannels: (guildId: string) => route`/guilds/${guildId}/top-read-channels`,
    gameOrganization: (guildId: string) => route`/guilds/${guildId}/game-organizations`,

    /** The code that confirms a new owner. */
    ownershipCode: (guildId: string) => route`/guilds/${guildId}/pincode`,

    /** Whether moderators need two-factor authentication. */
    mfa: (guildId: string) => route`/guilds/${guildId}/mfa`,

    vanityUrl: (guildId: string) => route`/guilds/${guildId}/vanity-url`,
    widget: (guildId: string) => route`/guilds/${guildId}/widget`,
    regions: (guildId: string) => route`/guilds/${guildId}/regions`,
    invites: (guildId: string) => route`/guilds/${guildId}/invites`,
    webhooks: (guildId: string) => route`/guilds/${guildId}/webhooks`,
    integrations: (guildId: string) => route`/guilds/${guildId}/integrations`,
    integration: (guildId: string, id: string) => route`/guilds/${guildId}/integrations/${id}`,
    syncIntegration: (guildId: string, id: string) => route`/guilds/${guildId}/integrations/${id}/sync`,
    auditLog: (guildId: string) => route`/guilds/${guildId}/audit-logs`,
    welcomeScreen: (guildId: string) => route`/guilds/${guildId}/welcome-screen`,
    newMemberWelcome: (guildId: string) => route`/guilds/${guildId}/new-member-welcome`,
    memberVerification: (guildId: string) => route`/guilds/${guildId}/member-verification`,
    onboarding: (guildId: string) => route`/guilds/${guildId}/onboarding`,
    onboardingResponses: (guildId: string) => route`/guilds/${guildId}/onboarding-responses`,
    newMemberActions: (guildId: string) => route`/guilds/${guildId}/new-member-actions`,

    completeNewMemberAction: (guildId: string, channelId: string) => {
      return route`/guilds/${guildId}/new-member-action/${channelId}`;
    },

    resourceChannel: (guildId: string, channelId: string) => route`/guilds/${guildId}/resource-channels/${channelId}`,

    newMemberAction: (guildId: string, channelId: string) => {
      return route`/guilds/${guildId}/new-member-actions/${channelId}`;
    },

    templates: (guildId: string) => route`/guilds/${guildId}/templates`,
    template: (guildId: string, code: string) => route`/guilds/${guildId}/templates/${code}`,
    applicationCommands: (guildId: string) => route`/guilds/${guildId}/application-command-index`,

    /** The commands of one app, with who can use them. */
    applicationCommand: (guildId: string, applicationId: string) => {
      return route`/guilds/${guildId}/application-commands/${applicationId}`;
    },

    commandPermissions: (guildId: string, applicationId: string, commandId: string) => {
      return route`/applications/${applicationId}/guilds/${guildId}/commands/${commandId}/permissions`;
    },

    scheduledEvents: (guildId: string) => route`/guilds/${guildId}/scheduled-events`,
    scheduledEvent: (guildId: string, eventId: string) => route`/guilds/${guildId}/scheduled-events/${eventId}`,

    /** For all of an event, or only one time of an event that repeats. */
    eventUsers: (guildId: string, eventId: string, exceptionId?: string) => {
      return exceptionId
        ? route`/guilds/${guildId}/scheduled-events/${eventId}/${exceptionId}/users`
        : route`/guilds/${guildId}/scheduled-events/${eventId}/users`;
    },

    ownEventUser: (guildId: string, eventId: string, exceptionId?: string) => {
      return exceptionId
        ? route`/guilds/${guildId}/scheduled-events/${eventId}/${exceptionId}/users/@me`
        : route`/guilds/${guildId}/scheduled-events/${eventId}/users/@me`;
    },

    eventUserCounts: (guildId: string, eventId: string) => {
      return route`/guilds/${guildId}/scheduled-events/${eventId}/users/counts`;
    },

    eventExceptions: (guildId: string, eventId: string) => {
      return route`/guilds/${guildId}/scheduled-events/${eventId}/exceptions`;
    },

    eventException: (guildId: string, eventId: string, exceptionId: string) => {
      return route`/guilds/${guildId}/scheduled-events/${eventId}/exceptions/${exceptionId}`;
    },

    voiceState: (guildId: string, userId: string) => route`/guilds/${guildId}/voice-states/${userId}`,
  },

  /** How a server is doing, for those who run it. */
  insights: {
    engagement: (guildId: string) => route`/guilds/${guildId}/analytics/engagement/overview`,
    growth: (guildId: string) => route`/guilds/${guildId}/analytics/growth-activation/overview`,
    retention: (guildId: string) => route`/guilds/${guildId}/analytics/growth-activation/retention`,
  },

  /** The hubs of schools. */
  studentHubs: {
    lookup: '/guilds/automations/email-domain-lookup',
    verifyCode: '/guilds/automations/email-domain-lookup/verify-code',
    waitlist: '/hub-waitlist/signup',
  },

  /** The "Server Hub", a page with widgets. The API calls it a space. */
  serverHubs: {
    root: (guildId: string) => route`/guilds/${guildId}/space`,
    settings: (guildId: string) => route`/guilds/${guildId}/space/settings`,

    /** The widgets that can be added. */
    catalog: (guildId: string) => route`/guilds/${guildId}/space/widgets/catalog`,

    /** What the widgets show. */
    widgets: (guildId: string) => route`/guilds/${guildId}/space/widgets/hydrate`,
  },

  /** Something from the shop, with its pictures. */
  collectibles: {
    product: (skuId: string) => route`/collectibles-products/${skuId}`,
    purchases: '/users/@me/collectibles-purchases',
  },

  boosts: {
    /** Who boosts a server. */
    ofGuild: (guildId: string) => route`/guilds/${guildId}/premium/subscriptions`,

    applied: (guildId: string, boostId: string) => route`/guilds/${guildId}/premium/subscriptions/${boostId}`,

    /** The user's own, used or not. */
    slots: '/users/@me/guilds/premium/subscription-slots',

    /** What a server has for its boosts. */
    powerups: (guildId: string) => route`/guilds/${guildId}/powerups`,

    /** Turns one on or off. */
    powerup: (guildId: string, skuId: string) => route`/guilds/${guildId}/skus/${skuId}`,

    /** What the store has for an app. */
    listings: '/store/published-listings/skus',
  },

  /** Only to show what's there. Everything that changes it is done on Discord's own pages. */
  billing: {
    paymentSources: '/users/@me/billing/payment-sources',
    subscriptions: '/users/@me/billing/subscriptions',

    /** The next payment. */
    preview: (subscriptionId: string) => route`/users/@me/billing/subscriptions/${subscriptionId}/preview`,

    history: '/users/@me/billing/history',
    invoiceLinks: '/users/@me/billing/invoice/breakdown',

    /** What something costs, for each length of time. */
    plans: (skuId: string) => route`/store/published-listings/skus/${skuId}/subscription-plans`,

    /** What the user has of an app, like months of Nitro that weren't used yet. */
    entitlements: (applicationId: string) => route`/users/@me/applications/${applicationId}/entitlements`,
  },

  gifts: {
    /** What the user bought to give away. */
    all: '/users/@me/entitlements/gifts',

    /** The links that the user made for them. */
    links: '/users/@me/entitlements/gift-codes',

    link: (code: string) => route`/users/@me/entitlements/gift-codes/${code}`,

    root: (code: string) => route`/entitlements/gift-codes/${code}`,
    accept: (code: string) => route`/entitlements/gift-codes/${code}/redeem`,
  },

  /** Servers of games like Minecraft that members can play on. */
  gameServers: {
    all: (guildId: string) => route`/guilds/${guildId}/game-servers`,
    wake: (guildId: string, serverId: string) => route`/guilds/${guildId}/game-servers/${serverId}/wake`,
  },

  members: {
    all: (guildId: string) => route`/guilds/${guildId}/members`,

    /** With `ME`, joining and the user's own nickname and avatar. */
    root: (guildId: string, userId: string) => route`/guilds/${guildId}/members/${userId}`,

    /** The user's banner, bio and pronouns in a server. */
    profile: (guildId: string, userId: string) => route`/guilds/${guildId}/profile/${userId}`,

    /** For the members page of a server's settings. */
    search: (guildId: string) => route`/guilds/${guildId}/members-search`,

    supplemental: (guildId: string) => route`/guilds/${guildId}/members/supplemental`,

    kickBulk: (guildId: string) => route`/guilds/${guildId}/bulk/kick`,
    timeOutBulk: (guildId: string) => route`/guilds/${guildId}/bulk/timeout`,
    editRolesBulk: (guildId: string) => route`/guilds/${guildId}/bulk/role`,
    prune: (guildId: string) => route`/guilds/${guildId}/prune`,
    pruneCount: (guildId: string) => route`/guilds/${guildId}/prune/v2`,

    /** Requests to join a server that has to approve its members. */
    joinRequests: (guildId: string) => route`/guilds/${guildId}/requests`,

    joinRequest: (guildId: string, requestId: string) => route`/guilds/${guildId}/requests/${requestId}`,
    ackJoinRequest: (guildId: string, requestId: string) => route`/guilds/${guildId}/requests/${requestId}/ack`,
    userJoinRequests: (guildId: string, userId: string) => route`/guilds/${guildId}/requests/users/${userId}`,
    anyJoinRequest: (requestId: string) => route`/join-requests/${requestId}`,

    /** A group DM to talk about it. */
    joinRequestChannel: (requestId: string) => route`/join-requests/${requestId}/interview`,
  },

  bans: {
    all: (guildId: string) => route`/guilds/${guildId}/bans`,
    root: (guildId: string, userId: string) => route`/guilds/${guildId}/bans/${userId}`,
    search: (guildId: string) => route`/guilds/${guildId}/bans/search`,
    bulk: (guildId: string) => route`/guilds/${guildId}/bulk-ban/v2`,
  },

  roles: {
    all: (guildId: string) => route`/guilds/${guildId}/roles`,
    root: (guildId: string, roleId: string) => route`/guilds/${guildId}/roles/${roleId}`,
    members: (guildId: string, roleId: string) => route`/guilds/${guildId}/roles/${roleId}/members`,
    memberIds: (guildId: string, roleId: string) => route`/guilds/${guildId}/roles/${roleId}/member-ids`,
    memberCounts: (guildId: string) => route`/guilds/${guildId}/roles/member-counts`,

    /** What someone has to have connected to get the role. */
    connections: (guildId: string, roleId: string) => {
      return route`/guilds/${guildId}/roles/${roleId}/connections/configuration`;
    },

    allConnections: (guildId: string) => route`/guilds/${guildId}/roles/connections-configurations`,

    checkConnections: (guildId: string, roleId: string) => {
      return route`/guilds/${guildId}/roles/${roleId}/connections/eligibility`;
    },

    getFromConnections: (guildId: string, roleId: string) => {
      return route`/guilds/${guildId}/roles/${roleId}/connections/assign`;
    },

    removeFromConnections: (guildId: string, roleId: string) => {
      return route`/guilds/${guildId}/roles/${roleId}/connections/unassign`;
    },
  },

  autoMod: {
    rules: (guildId: string) => route`/guilds/${guildId}/auto-moderation/rules`,
    rule: (guildId: string, ruleId: string) => route`/guilds/${guildId}/auto-moderation/rules/${ruleId}`,
    validateRule: (guildId: string) => route`/guilds/${guildId}/auto-moderation/rules/validate`,
    alertAction: (guildId: string) => route`/guilds/${guildId}/auto-moderation/alert-action`,
    clearMentionRaid: (guildId: string) => route`/guilds/${guildId}/auto-moderation/clear-mention-raid`,
    reportRaid: (guildId: string) => route`/guilds/${guildId}/auto-moderation/report-raid`,
    falseAlarm: (guildId: string) => route`/guilds/${guildId}/auto-moderation/false-alarm`,
    incidentActions: (guildId: string) => route`/guilds/${guildId}/incident-actions`,
  },

  /** Emojis, stickers and sounds. */
  expressions: {
    emojis: (guildId: string) => route`/guilds/${guildId}/emojis`,
    emoji: (guildId: string, emojiId: string) => route`/guilds/${guildId}/emojis/${emojiId}`,
    topEmojis: (guildId: string) => route`/guilds/${guildId}/top-emojis`,

    /** Where it's from, for ones of servers the user isn't in. */
    emojiSource: (emojiId: string) => route`/emojis/${emojiId}/source`,

    stickerGuild: (stickerId: string) => route`/stickers/${stickerId}/guild`,

    stickers: (guildId: string) => route`/guilds/${guildId}/stickers`,
    guildSticker: (guildId: string, stickerId: string) => route`/guilds/${guildId}/stickers/${stickerId}`,
    sticker: (stickerId: string) => route`/stickers/${stickerId}`,
    stickerPacks: '/sticker-packs',
    stickerPack: (packId: string) => route`/sticker-packs/${packId}`,

    sounds: (guildId: string) => route`/guilds/${guildId}/soundboard-sounds`,
    sound: (guildId: string, soundId: string) => route`/guilds/${guildId}/soundboard-sounds/${soundId}`,
    topSounds: (guildId: string) => route`/guilds/${guildId}/top-soundboard-sounds`,
    defaultSounds: '/soundboard-default-sounds',

    /** The default ones, and those for people with Nitro. */
    soundCatalog: '/soundboard-sounds/catalog',

    soundGuild: (soundId: string, channelId: string) => route`/soundboard-sounds/${soundId}/guild/${channelId}`,
  },

  invites: {
    root: (code: string) => route`/invites/${code}`,
  },

  templates: {
    root: (code: string) => route`/guilds/templates/${code}`,
  },

  webhooks: {
    root: (webhookId: string) => route`/webhooks/${webhookId}`,
  },

  discovery: {
    guilds: '/discoverable-guilds',
    search: '/discoverable-guilds/search',
    categories: '/discovery/categories',
    metadata: (guildId: string) => route`/guilds/${guildId}/discovery-metadata`,
    checklist: (guildId: string) => route`/guilds/${guildId}/discovery-checklist`,
    requirements: (guildId: string) => route`/guilds/${guildId}/discovery-requirements`,

    category: (guildId: string, categoryId: number) => {
      return route`/guilds/${guildId}/discovery-categories/${categoryId}`;
    },
  },

  stages: {
    all: '/stage-instances',
    root: (channelId: string) => route`/stage-instances/${channelId}`,
  },

  connections: {
    authorize: (type: string) => route`/connections/${type}/authorize`,
    callback: (type: string) => route`/connections/${type}/callback`,

    /** Domains are connected with a record instead of a login. */
    domain: (domain: string) => route`/users/@me/connections/domain/${domain}`,

    joinServer: (integrationId: string) => route`/integrations/${integrationId}/join`,
  },

  applications: {
    public: (applicationId: string) => route`/applications/${applicationId}/public`,
    allPublic: '/applications/public',
    rpc: (applicationId: string) => route`/oauth2/applications/${applicationId}/rpc`,

    /** The pictures that it can show in someone's status. */
    assets: (applicationId: string) => route`/oauth2/applications/${applicationId}/assets`,

    /** Makes Discord's copies of pictures on other websites. */
    externalAssets: (applicationId: string) => route`/applications/${applicationId}/external-assets`,

    commands: (applicationId: string) => route`/applications/${applicationId}/application-command-index`,

    /** Who can use its commands in a server. */
    commandPermissions: (applicationId: string, guildId: string) => {
      return route`/applications/${applicationId}/guilds/${guildId}/commands/permissions`;
    },

    /** With the id of the app, it's for all commands that don't have their own. */
    ownCommandPermissions: (applicationId: string, guildId: string, commandId: string) => {
      return route`/applications/${applicationId}/guilds/${guildId}/commands/${commandId}/permissions`;
    },

    /** How its widget on profiles looks. */
    widgetConfigs: (applicationId: string) => route`/applications/${applicationId}/widget-configs`,

    featuredWidgetConfigs: '/widget-configs/featured',
    disclosures: (applicationId: string) => route`/applications/${applicationId}/disclosures`,
    directory: '/application-directory-static/search',
    ofMyGuilds: '/users/@me/guilds/integration-application-ids',
    directoryCategories: '/application-directory-static/categories',
    directoryCollections: '/application-directory-static/collections',
    directoryEntry: (applicationId: string) => route`/application-directory-static/applications/${applicationId}`,

    similar: (applicationId: string) => {
      return route`/application-directory-static/applications/${applicationId}/similar`;
    },
  },

  oauth2: {
    authorize: '/oauth2/authorize',
    webhookChannels: '/oauth2/authorize/webhook-channels',

    /** The apps the user gave access. */
    tokens: '/oauth2/tokens',

    token: (tokenId: string) => route`/oauth2/tokens/${tokenId}`,
  },

  wishlists: {
    root: (wishlistId: string) => route`/wishlists/${wishlistId}`,
    own: (wishlistId: string) => route`/users/@me/wishlists/${wishlistId}`,

    /** Adds to the user's wishlist, and makes it when they have none. */
    items: '/users/@me/wishlist/items',

    item: (wishlistId: string, skuId: string) => route`/users/@me/wishlists/${wishlistId}/items/${skuId}`,
  },

  recentActivity: {
    of: (userId: string) => route`/content-inventory/users/${userId}/outbox`,

    /** Forgets everything the user did in the same game or app. */
    history: (entryId: string) => route`/content-inventory/users/@me/outbox/entries/id/${entryId}/history`,
  },

  games: {
    all: '/games',
    autocomplete: '/games/autocomplete',

    /** Programs that aren't games. */
    exclusions: '/games/detectable/exclusions',

    /** Messages from the announcement channel of its own server. */
    announcements: (gameId: string) => route`/games/${gameId}/announcements`,
  },

  gifs: {
    search: '/gifs/search',
    suggest: '/gifs/suggest',
    select: '/gifs/select',
    trending: '/gifs/trending',
    trendingGifs: '/gifs/trending-gifs',
    trendingSearches: '/gifs/trending-search',
  },

  reports: {
    menu: (name: string) => route`/reporting/menu/${name}`,
    root: (name: string) => route`/reporting/${name}`,
    closeFlag: (channelId: string) => route`/mod-report/${channelId}/close`,
    reopenFlag: (channelId: string) => route`/mod-report/${channelId}/reopen`,
  },

  ageCheck: {
    methods: '/age-verification/methods/v2',
    start: '/age-verification/verify/v2',

    /** For accounts that are suspended because of their age. These take the token from the failed login. */
    suspended: {
      methods: '/age-verification/suspended/methods/v2',
      start: '/safety-hub/suspended/request-verification/v2',
      result: '/safety-hub/suspended/check-verification/v2',
      manualReview: '/age-verification/suspended/manual-review',
    },
  },

  /** Where voice servers are, for calls. */
  voiceRegions: '/voice/regions',

  /** Whether it's a key that someone keeps between calls. */
  matchVoiceKey: (userId: string) => route`/voice/${userId}/match-public-key`,

  streams: {
    /** Only to change the region. */
    root: (streamKey: string) => route`/streams/${streamKey}/stream`,

    preview: (streamKey: string) => route`/streams/${streamKey}/preview`,
    notify: (streamKey: string) => route`/streams/${streamKey}/notify`,
  },

  unfurl: '/unfurler/embed-urls',

  /** Developers who own apps together. */
  teams: '/teams',

  /** What Discord did about the account. */
  safetyHub: '/safety-hub/@me',

  requestReview: (classificationId: string) => route`/safety-hub/request-review/${classificationId}`,
} as const;

// API errors

/** The ones that mean something by themselves. */
export const HttpStatus = {
  Forbidden: 403,
  Conflict: 409,
  TooManyRequests: 429,

  /** This one and everything above it is Discord's fault. */
  ServerError: 500,
} as const;

/** The ones that are handled in a special way. https://docs.discord.food/topics/errors#json-error-codes */
export const ErrorCode = {
  UnknownChannel: 10003,
  UnknownIntegration: 10005,
  UnknownMessage: 10008,
  UnknownGift: 10038,
  ExplicitContent: 20009,
  AccountScheduledForDeletion: 20011,
  AccountDisabled: 20013,
  SlowmodeRateLimited: 20016,
  AnnouncementEditedTooOften: 20022,
  UnderMinimumAge: 20024,
  VanityUrlNeededForServerPage: 20040,
  VanityUrlForEmployeesOnly: 20044,
  VanityUrlRequirementsNotMet: 20045,

  /** Discord doesn't know how old the user is, and this needs an age check. */
  AgeNotConfirmed: 20086,

  TooManyGuilds: 30001,
  TooManyFriends: 30002,
  TooManyPins: 30003,
  TooManyWebhooks: 30007,
  TooManyEmojis: 30008,
  TooManyReactions: 30010,
  TooManyAttachments: 30015,
  TooManyInvites: 30016,
  TooManyAnimatedEmojis: 30018,
  GuildFull: 30019,

  /** The server is too small for insights. */
  TooFewMembers: 30029,

  TooManyThreadMembers: 30033,
  TotalUploadSizeTooLarge: 30053,
  TooManyBlockedUsers: 30059,
  TooManySavedMessages: 30074,
  TooManyFriendRequests: 30078,
  Unauthorized: 40001,
  UserBanned: 40007,

  /** The user took the access of Discord away on the other platform's side. */
  ConnectionRevoked: 40012,

  VerificationRequired: 40002,
  OpeningDirectMessagesTooFast: 40003,
  SendMessagesTemporarilyDisabled: 40004,
  FileTooLarge: 40005,
  EmptyFile: 40006,

  /** A forum where every post needs a tag has to keep one that everyone can use. */
  NonModeratedTagRequired: 40066,

  LimitedAccess: 40068,
  InvitesPaused: 40069,
  MissingAccess: 50001,
  CannotMessageUser: 50007,
  MissingPermissions: 50013,
  InvalidPassword: 50018,
  MessageFromOtherChannel: 50019,
  SystemMessage: 50021,
  InvalidFormBody: 50035,
  UploadTooLarge: 50045,
  InvalidFile: 50046,
  GiftAlreadyClaimed: 50050,
  GiftAlreadyOwned: 50051,
  GiftForSomeoneElse: 50054,
  ThreadArchived: 50083,
  UnavailableInCountry: 50095,
  CannotFriendSelf: 50096,
  GiftRejected: 50097,
  InvalidUserSettings: 50105,
  CannotResizeImage: 50138,
  UploadNotFound: 50146,
  CannotMessageGameFriend: 50251,
  CannotMessageOfflineAccount: 50252,
  NoMutualGuilds: 50278,
  AgeCheckMethodUnavailable: 50603,

  /** An important request needs another two-factor check. */
  MfaRequired: 60003,

  /** They can't join, for example because they were banned or left Discord. */
  ApplicantNotEligible: 150023,

  PhoneVerificationRequired: 70007,

  /** The author of the message blocked the user. */
  ReactionBlocked: 90001,

  /** The user's Nitro is from the app store of a phone. */
  GiftForManagedSubscription: 100021,

  /** The user has another kind of Nitro. */
  GiftForOtherSubscription: 100023,

  /** The last payment of the user's Nitro isn't done. */
  GiftWithOpenInvoice: 100024,

  GiftWithUnusablePaymentSource: 100060,
  GiftSubscriptionForSomeoneElse: 100168,

  FriendRequestsDisabled: 80000,
  AlreadyFriends: 80007,

  /** Accepting a request from someone with nothing in common needs another yes. */
  StrangerNotConfirmed: 80013,

  TooManyThreads: 160006,
  TooManyAnnouncementThreads: 160007,
  AutomodMessageBlocked: 200000,
  AutomodTitleBlocked: 200001,
  AutomodUnavailable: 200002,
  HarmfulLinkMessageBlocked: 240000,
  HarmfulLinkBlocked: 240001,
  FriendRequestsLimited: 340007,
  GuildTooBusy: 400005,

  /** The user can't ask for a review of this violation now. */
  ReviewNotAllowed: 522001,

  TooManyScheduledMessages: 640003,

  /** Joining a big server that's only for adults. */
  LargeGuildAgeRestricted: 700000,
} as const;

/** Codes for what an account or a server isn't allowed to do for now, because it broke the rules. */
export const LIMITED_ACCESS_CODES = {
  account: { first: 340000, last: 349999 },
  guild: { first: 400000, last: 409999 },
} as const;

// Channels

/** Every kind of thread. */
export const THREAD_TYPES: ReadonlySet<ChannelType> = new Set([
  ChannelType.AnnouncementThread,
  ChannelType.PublicThread,
  ChannelType.PrivateThread,
]);

/** The user flag of someone who only plays a game with Discord in it, and has no account of their own. */
export const PROVISIONAL_ACCOUNT_FLAG = 1 << 23;

/** The flag of a private channel that's not in the list, like the ones of games. */
export const UNLISTED_CHANNEL_FLAG = 1 << 26;

/** The flag of a group DM about someone's application to a server. Its id is the one of the application. */
export const INTERVIEW_CHANNEL_FLAG = 1 << 16;

/** In seconds. */
export const MAX_SLOWMODE = 21_600;

/** A flag that `ChannelFlags` doesn't have: everything in the channel is a spoiler. */
export const SPOILER_CHANNEL_FLAG = 1 << 21;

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
  ChannelType.AnnouncementThread,
  ChannelType.PublicThread,
  ChannelType.PrivateThread,
  ChannelType.DM,
  ChannelType.GroupDM,
  ChannelType.GuildVoice,
  ChannelType.GuildStageVoice,
  ChannelType.GuildText,
  ChannelType.GuildAnnouncement,
]);

/** Someone's answer to a scheduled event. */
export const RsvpResponse = {
  Uninterested: 0,
  Interested: 1,
} as const;

export type RsvpResponse = (typeof RsvpResponse)[keyof typeof RsvpResponse];

/** How many events of a series Discord counts in one request. */
export const MAX_COUNTED_OCCURRENCES = 10;

/** How many of the picked tags a post needs. */
export const ForumTagMatch = {
  Some: 'match_some',
  All: 'match_all',
} as const;

export type ForumTagMatch = (typeof ForumTagMatch)[keyof typeof ForumTagMatch];

/** What makes a sound in a thread. Without one of these it's what its channel does. */
export const ThreadMemberFlags = {
  AllMessages: 1 << 1,
  OnlyMentions: 1 << 2,
  Nothing: 1 << 3,
} as const;

/** How the members page of a server's settings can be sorted. */
export const MemberSort = {
  NewestInGuild: 1,
  OldestInGuild: 2,
  NewestOnDiscord: 3,
  OldestOnDiscord: 4,
} as const;

/** How someone came to a server. */
export const JoinSource = {
  Unknown: 0,
  Bot: 1,
  Integration: 2,
  Discovery: 3,
  Hub: 4,
  Invite: 5,
  VanityUrl: 6,
  ManualVerification: 7,
  LinkedChannel: 8,
} as const;

/** The groups of a member list for people without a role that's shown separately. */
export const MemberGroupId = {
  Online: 'online',
  Offline: 'offline',
} as const;

// Voice

export const VOICE_GATEWAY_VERSION = 9;

/** What the client and a voice server send each other. The ones for end-to-end encryption start at 21. */
export const VoiceOpcode = {
  Identify: 0,
  SelectProtocol: 1,
  Ready: 2,
  Heartbeat: 3,
  SessionDescription: 4,
  Speaking: 5,
  HeartbeatAck: 6,
  Resume: 7,
  Hello: 8,
  Resumed: 9,
  ClientsConnect: 11,
  Video: 12,
  ClientDisconnect: 13,
  SessionUpdate: 14,
  MediaSinkWants: 15,
  ClientFlags: 18,
  ClientPlatform: 20,
  PrepareTransition: 21,
  ExecuteTransition: 22,
  TransitionReady: 23,
  PrepareEpoch: 24,
  ExternalSender: 25,
  KeyPackage: 26,
  Proposals: 27,
  CommitWelcome: 28,
  AnnounceCommit: 29,
  Welcome: 30,
  InvalidCommitWelcome: 31,
  NoRoute: 32,
} as const;

export const VoiceCloseCode = {
  /** Also our own, for when heartbeats aren't answered. */
  ConnectionLost: 4000,

  AuthenticationFailed: 4004,
  InvalidSession: 4006,
  ServerNotFound: 4011,
  ServerCrashed: 4015,

  /** The call only takes clients with end-to-end encryption. */
  EncryptionRequired: 4017,

  /** From here on they're the client's own. */
  CannotResume: 4801,

  RepeatedInvalidMessages: 4803,
  DowngradeRefused: 4804,
  InvalidEncryptionMessage: 4805,
} as const;

/** What someone sends. Only `Voice` lights up their avatar. */
export const SpeakingFlags = {
  None: 0,
  Voice: 1 << 0,
  SoundShare: 1 << 1,
  Priority: 1 << 2,
} as const;

/** What others can do with the user's voice. It goes with the voice state. */
export const VoiceFlags = {
  AllowVoiceRecording: 1 << 1,
} as const;

/** What someone in a call uses. */
export const VoicePlatform = {
  Desktop: 0,
  Mobile: 1,
  Xbox: 2,
  PlayStation: 3,
  Quest: 4,
} as const;

/** In percent. People start at 100, and the sound of a stream is quieter. */
export const DEFAULT_VOLUME = { voice: 100, stream: 18 } as const;

/** In bits per second, for calls and channels that don't say. */
export const DEFAULT_BITRATE = 64_000;

/** Why a stream ended or didn't start. */
export const StreamDeleteReason = {
  UserRequested: 'user_requested',
  StreamFull: 'stream_full',
  Unauthorized: 'unauthorized',
  RateLimited: 'safety_guild_rate_limited',
} as const;

/** What a shared screen is for. With `Custom` the user chooses the size and the frame rate. */
export const StreamPreset = {
  Video: 1,
  Documents: 2,
  Custom: 3,
} as const;

/** The lines of a screen that's shared in its own size. */
export const SOURCE_HEIGHT = 0;

/** What a screen can be shared in, when the user chooses. */
export const STREAM_HEIGHTS = [480, 720, 1080, 1440, SOURCE_HEIGHT] as const;
export const STREAM_FRAME_RATES = [15, 30, 60] as const;

/** The lowest bitrate of a voice channel, in bits per second. */
export const MIN_BITRATE = 8000;

/** `video_quality_mode` of a voice channel. */
export const VideoQuality = {
  Auto: 1,
  Full: 2,
} as const;

/** How an emoji flies over a voice channel. The first needs Nitro. */
export const VoiceEffectAnimation = {
  Premium: 0,
  Basic: 1,
} as const;

/** The premium ones that Discord picks from when someone joins with an entrance sound. */
export const ENTRANCE_ANIMATIONS = [10, 11, 12, 13, 14, 15];

// Messages

/** Where Discord has types of reactions, this is a vote in a poll. */
export const VOTE_REACTION = 2;

/** In one message. */
export const MAX_ATTACHMENTS = 10;

/** All files of a message together. */
export const MAX_ATTACHMENTS_SIZE = 500 * MEGABYTE;

/** In front of the name of a file that's a spoiler. Older clients only know it from that. */
export const SPOILER_PREFIX = 'SPOILER_';

/** Missing in discord-api-types: news from a server's hub, like a new leader of the leaderboard. */
export const SERVER_HUB_MESSAGE_TYPE = 69;

/** The ones that show another message above their own. */
export const MESSAGE_TYPES_WITH_REFERENCE: ReadonlySet<MessageType> = new Set([
  MessageType.Reply,
  MessageType.ThreadStarterMessage,
  MessageType.ContextMenuCommand,
]);

// Servers

/** Features that only matter to clients, so Discord doesn't document them. The others are in `GuildFeature`. */
export const ClientGuildFeature = {
  /** Where someone decided about the feed of activities. Without these it depends on how many members there are. */
  ActivityFeedOff: 'ACTIVITY_FEED_DISABLED_BY_USER',

  ActivityFeedOn: 'ACTIVITY_FEED_ENABLED_BY_USER',

  /** It has at least one, see `gameServers`. */
  GameServers: 'GAME_SERVERS',

  /** Messages can't leave the server through "Forward". */
  ForwardingOff: 'FORWARDING_DISABLED',

  GuildOnboarding: 'GUILD_ONBOARDING',

  /** It may be off by now. */
  GuildOnboardingEverEnabled: 'GUILD_ONBOARDING_EVER_ENABLED',

  /** Shows the "Server Guide". */
  GuildServerGuide: 'GUILD_SERVER_GUIDE',

  /** It can have a tag that members show next to their name. */
  ServerTag: 'GUILD_TAGS',

  /** People have to apply, and someone decides about them. */
  ManualApproval: 'MEMBER_VERIFICATION_MANUAL_APPROVAL',

  // What servers can get for boosts one by one. Tags and colors for roles are in this too.
  CrawlyBadges: 'GUILD_TAGS_BADGE_PACK_CREEPY_CRAWLIES',

  FlexBadges: 'GUILD_TAGS_BADGE_PACK_FLEX',
  PetBadges: 'GUILD_TAGS_BADGE_PACK_PETS',
  PlantBadges: 'GUILD_TAGS_BADGE_PACK_PLANT',

  /** It has every level without boosts. */
  Tier3Override: 'PREMIUM_TIER_3_OVERRIDE',

  /** Shows the page of the members in the channel list. Servers with Community always have it. */
  MembersPage: 'ENABLED_MODERATION_EXPERIENCE_FOR_NON_COMMUNITY',

  MoreEmoji: 'MORE_EMOJI',
  NonCommunityRaidAlerts: 'NON_COMMUNITY_RAID_ALERTS',

  /** Kicking everyone who hasn't been there for a while isn't for other moderators. */
  PruneRequiresAdmin: 'PRUNE_REQUIRES_ADMIN',
} as const;

/** Who can see a server's profile. */
export const GuildVisibility = {
  NotSpecified: 0,
  Public: 1,
  Restricted: 2,
  PublicWithRecruitment: 3,
} as const;

export type GuildVisibility = (typeof GuildVisibility)[keyof typeof GuildVisibility];

export const InviteFlags = {
  /** For people who leave when they disconnect from voice. */
  IsGuest: 1 << 0,

  /** Lets people in without answering the server's form. */
  SkipsApplication: 1 << 3,
} as const;

/** What finishes a task for new members. */
export const NewMemberActionType = {
  View: 0,
  Chat: 1,
} as const;

export type NewMemberActionType = (typeof NewMemberActionType)[keyof typeof NewMemberActionType];

/** Whether everyone in a server can see its hub, or only those who manage it. */
export const ServerHubStatus = {
  Draft: 0,
  Published: 1,
} as const;

export type ServerHubStatus = (typeof ServerHubStatus)[keyof typeof ServerHubStatus];

export const ServerHubWidgetType = {
  /** Who plays the most. */
  Leaderboard: 'leaderboard',

  Whiteboard: 'whiteboard',
  PopularMusic: 'popular_music',
  ImageText: 'image_text',
  PopularGames: 'popular_games',
} as const;

export type ServerHubWidgetType = (typeof ServerHubWidgetType)[keyof typeof ServerHubWidgetType];

/** What a week of the leaderboard is about. The value of `HoursPlayed` is in milliseconds. */
export const LeaderboardStat = {
  HoursPlayed: 1,
  DaysPlayed: 2,
  UniqueGamesPlayed: 3,
} as const;

/** Missing in discord-api-types: a hidden channel where the whiteboard of a server's hub runs. */
export const SERVER_HUB_CHANNEL_TYPE = 20;

export const GameServerStatus = {
  Starting: 'starting',
  StartupFailed: 'startup_failed',
  MissingStock: 'missing_stock',
  Sleeping: 'sleeping',
  Offline: 'offline',
  Suspended: 'suspended',
  Online: 'online',
  Deleted: 'deleted',
  ProviderErrored: 'provider_errored',
} as const;

export type GameServerStatus = (typeof GameServerStatus)[keyof typeof GameServerStatus];

export interface BoostLevelLimits {
  /** How many boosts the level takes. */
  boosts: number;

  /** The number of slots. Animated emojis have as many of their own. */
  emojis: number;

  stickers: number;
  sounds: number;

  /** In bits per second. */
  bitrate: number;

  /** People in a stage while someone has their camera on. */
  stageVideoUsers: number;
}

/** What a server gets for its boosts, by `premium_tier`. Use the helpers in `guilds/limits`: some servers get more. */
export const BOOST_LEVEL_LIMITS: readonly BoostLevelLimits[] = [
  {
    boosts: 0,
    emojis: 50,
    stickers: 5,
    sounds: 8,
    bitrate: 96_000,
    stageVideoUsers: 50,
  },
  {
    boosts: 2,
    emojis: 100,
    stickers: 15,
    sounds: 24,
    bitrate: 128_000,
    stageVideoUsers: 50,
  },
  {
    boosts: 7,
    emojis: 150,
    stickers: 30,
    sounds: 36,
    bitrate: 256_000,
    stageVideoUsers: 150,
  },
  {
    boosts: 14,
    emojis: 250,
    stickers: 60,
    sounds: 48,
    bitrate: 384_000,
    stageVideoUsers: 300,
  },
];

/** The app that what servers get for boosts belongs to, in the store. */
export const POWERUPS_APPLICATION_ID = '1340102344645283891';

/** What servers can get for their boosts, by its id in the store. */
export const PowerupSku = {
  Level1: '1341586379779604621',
  Level2: '1341586379779604622',
  Level3: '1341586379779604623',
  ServerTag: '1351706802684952639',
  RoleStyles: '1354906318279807056',
  VanityUrl: '1387197800336330924',
  FlexBadges: '1395150519886024775',
  PetBadges: '1395150923734581339',
  PlantBadges: '1466209416922667288',
  CrawlyBadges: '1466209416931055898',
  LargeUploads: '1479204648718958665',
  ServerTheme: '1493634428604252161',
} as const;

/** How many boosts a perk takes, by the feature that the server gets. */
export const PERK_COSTS: Record<string, number> = {
  [GuildFeature.VanityURL]: 5,
  [GuildFeature.GuildTags]: 3,
  [GuildFeature.EnhancedRoleColors]: 3,
  [ClientGuildFeature.PetBadges]: 3,
  [ClientGuildFeature.FlexBadges]: 5,
  [ClientGuildFeature.PlantBadges]: 3,
  [ClientGuildFeature.CrawlyBadges]: 2,
};

/** After a boost was used, it can't go to another server for this long. */
export const BOOST_COOLDOWN_DAYS = 7;

/** Where a server's id goes for the sounds that everyone has. */
export const DEFAULT_SOUNDS = '0';

/** Sizes are in bytes, lengths in characters. */
export const ExpressionLimits = {
  EmojiFile: 256 * 1024,
  EmojiName: 32,
  StickerFile: 512 * 1024,
  StickerName: 30,
  StickerDescription: 100,
  SoundFile: 512 * 1024,
  SoundName: 32,

  /** In seconds. */
  SoundDuration: 5.2,
} as const;

// Limits

/** The longest text that Discord takes, in characters. What's about emojis and the like is in `ExpressionLimits`. */
export const MaxLength = {
  /** Without Nitro. */
  Message: 2000,

  AttachmentDescription: 1024,

  /** All words and filters together. */
  SearchQuery: 512,

  PollQuestion: 300,
  PollAnswer: 55,
  Username: 32,

  /** A name from before usernames were unique, with `#` and four digits. */
  OldUsername: 37,

  /** Also for the name that's the same in every server. */
  Nickname: 32,

  CustomStatus: 128,
  Pronouns: 40,
  AboutMe: 190,

  /** What goes along with a friend request. */
  FriendRequestNote: 120,

  SecurityKeyName: 32,
  GuildName: 100,
  FolderName: 32,

  /** For channels, threads and groups. */
  ChannelName: 100,

  ChannelTopic: 1024,

  /** What people read before they post in a forum. */
  PostGuidelines: 4096,

  ForumTag: 20,
  VoiceStatus: 500,
  StageTopic: 120,
  EventName: 100,
  EventLocation: 100,
  EventDescription: 1000,

  /** For the audit log. */
  Reason: 512,

  /** What people see when the server doesn't let them in. */
  RejectionReason: 160,

  /** What automod says when it blocks a message. */
  AutoModMessage: 300,

  ServerRule: 300,
  FormQuestion: 300,
  GuildDescription: 300,
  DiscoveryTag: 30,
  ServerTag: 4,
  FormChoice: 150,
  FormShortAnswer: 150,
  FormLongAnswer: 1000,
  OnboardingQuestion: 100,
  OnboardingAnswer: 50,
  OnboardingAnswerDescription: 100,
  WelcomeMessage: 300,
  NewMemberTask: 60,
  ResourceTitle: 30,
  ResourceDescription: 200,
  Domain: 253,
} as const;

/** The shortest text that Discord takes, in characters. */
export const MinLength = {
  Username: 2,
  EmojiName: 2,
  StickerName: 2,
  StickerDescription: 2,
  SoundName: 2,
  WelcomeMessage: 7,
  NewMemberTask: 7,
} as const;

/** In front of a message, it makes no sound. */
export const SILENT_PREFIX = '@silent';

/** The most that Discord takes of something. */
export const MaxCount = {
  Pins: 250,
  Reminders: 50,
  Bookmarks: 500,

  /** Where one message can be forwarded to at a time. */
  ForwardDestinations: 5,

  PollAnswers: 10,
  PostTags: 5,

  /** With the user. */
  GroupMembers: 10,

  /** Groups that can be left at a time. */
  LeftGroups: 1000,

  RecentAvatars: 6,
  ServerRules: 16,

  /** Of a server's application, with its rules. */
  FormQuestions: 5,

  /** Questions for new members, and how many of them are asked before joining. */
  Questions: 15,

  PreJoinQuestions: 4,

  OnboardingAnswers: 50,

  /** With this many, the answers of a question are in a dropdown instead of cards. */
  OnboardingAnswerCards: 13,

  /** Of the server guide. */
  NewMemberTasks: 5,

  GuideResources: 7,

  /** Words to find a server with in Server Discovery. */
  DiscoveryTags: 10,

  FormChoices: 8,

  /** Requests to join that can be accepted at a time. */
  AcceptedJoinRequests: 200,

  /** Roles of a member that can be changed at a time. */
  ChangedRoles: 10,

  /** Members that can be added to a role at a time. */
  AddedRoleMembers: 30,
} as const;

/** A question in the form of a server needs at least this many. */
export const MIN_FORM_CHOICES = 2;

/** In bytes. */
export const MAX_GROUP_ICON_SIZE = 8 * MEGABYTE;

// Permissions

export const Permissions = {
  ...PermissionFlagsBits,

  /** Not in discord-api-types yet. */
  ManageOfficialMessages: 1n << 53n,
} as const;

/** In servers that ask moderators for two-factor authentication, these don't work without it. */
export const ELEVATED_PERMISSIONS = /* @__PURE__ */ [
  Permissions.KickMembers,
  Permissions.BanMembers,
  Permissions.Administrator,
  Permissions.ManageChannels,
  Permissions.ManageGuild,
  Permissions.ManageRoles,
  Permissions.ManageMessages,
  Permissions.ManageThreads,
  Permissions.ModerateMembers,
].reduce((all, permission) => all | permission, 0n);

// Users

/** Discord's own bot, which writes messages that only the user sees. */
export const CLYDE_ID = '1';

/** Why Discord warns about the other person in a DM. The ones for teenagers are left out. */
export const SafetyWarningType = {
  StolenAccount: 4,
} as const;

export const RelationshipType = {
  None: 0,
  Friend: 1,
  Blocked: 2,
  IncomingRequest: 3,
  OutgoingRequest: 4,
  Implicit: 5,
} as const;

/** What Discord knows about the user's age. Inferred is its own guess, without a check. */
export const AgeStatus = {
  Unconfirmed: 1,
  ConfirmedTeen: 2,
  ConfirmedAdult: 3,
  InferredAdult: 4,
  InferredTeen: 5,
} as const;

/** What needs an age check where the user lives. */
export const AgeGatedFeature = {
  NsfwSpaces: 1 << 0,
  SensitiveContentSettings: 1 << 1,
  DirectMessageSettings: 1 << 2,
  MessageRequestSettings: 1 << 3,
  LargeGuilds: 1 << 4,
  NsfwCommands: 1 << 5,

  /** An age check is offered where something is only for adults, also without one of the others. */
  ReactiveCheck: 1 << 6,

  StageSpeaking: 1 << 7,

  /** Shows a notice that an age check is needed for some things. */
  Notice: 1 << 9,
} as const;

/** Settings that start with what teens get, where the user lives. Adults can change them. */
export const TeenDefault = {
  SensitiveContent: 1 << 0,
  StrangerRequests: 1 << 1,
  MessageRequests: 1 << 2,
  GuildActivity: 1 << 3,
  SpamFilter: 1 << 4,
  FriendsOnlyMessages: 1 << 5,
  FriendsOnlyProfile: 1 << 6,
} as const;

/** How someone can show their age. Discord can send others, those come with an icon. */
export const AgeCheckMethod = {
  Id: 1,
  VideoSelfie: 3,
  CreditCard: 5,
  GoogleWallet: 9,
  AgeKey: 10,
} as const;

/** What came out of the age check of a suspended account. */
export const SuspendedAgeResult = {
  Pending: 1,
  Unsuspended: 2,
  OtherViolationsRemain: 3,
  Underage: 4,

  /** Underage, but the user can ask for a person to look at it. */
  UnderageWithReview: 5,
} as const;

/** Some of the flags of an application. */
export const ApplicationFlags = {
  SocialLayerLimited: 1 << 10,
  SocialLayer: 1 << 27,
} as const;

/** What the user can let Discord do with their data. */
export const Consent = {
  UsageStatistics: 'usage_statistics',
  Personalization: 'personalization',
} as const;

/** What a copy of the user's data can have in it. */
export const DATA_REQUEST_PARTS = [
  'Account',
  'Analytics',
  'Activities',
  'Ads',
  'Messages',
  'Servers',
  'Zendesk',
] as const;

export type DataRequestPart = (typeof DATA_REQUEST_PARTS)[number];

export const LibraryFlags = {
  Hidden: 1 << 0,

  /** Doesn't show others that the user plays it. */
  Private: 1 << 1,

  OverlayDisabled: 1 << 2,
} as const;

/** Kinds of two-factor authentication. */
export const AuthenticatorType = {
  SecurityKey: 1,
  App: 2,
  Sms: 3,
} as const;

/** What the user is in a server that broke the rules. */
export const GuildMemberType = {
  Owner: 1,
  Member: 2,
} as const;

/** Why the user wants Discord to look at a decision again. */
export const ReviewReason = {
  NotAViolation: 0,
  UnfairRule: 1,
  UnfairPenalty: 2,
  Other: 3,
} as const;

/** What Discord can do about a violation. */
export const ViolationAction = {
  Ban: 0,
} as const;

/** Where the user can ask for a review. */
export const ReviewPlace = {
  Website: 0,
  AgeCheck: 1,
  App: 2,
} as const;

/** How far Discord is with looking at a decision again. */
export const ReviewStatus = {
  Pending: 1,
  Upheld: 2,
  Invalidated: 3,
} as const;

/** What Discord thinks of an account. */
export const StandingState = {
  AllGood: 100,
  Limited: 200,
  VeryLimited: 300,
  AtRisk: 400,
  Suspended: 500,
} as const;

/** What Discord wants from the user before they can go on. With `Or` they can choose. */
export const RequiredAction = {
  AcceptAgreements: 'AGREEMENTS',
  VerifyEmail: 'REQUIRE_VERIFIED_EMAIL',
  ReverifyEmail: 'REQUIRE_REVERIFIED_EMAIL',
  VerifyPhone: 'REQUIRE_VERIFIED_PHONE',
  ReverifyPhone: 'REQUIRE_REVERIFIED_PHONE',
  VerifyEmailOrPhone: 'REQUIRE_VERIFIED_EMAIL_OR_VERIFIED_PHONE',
  ReverifyEmailOrVerifyPhone: 'REQUIRE_REVERIFIED_EMAIL_OR_VERIFIED_PHONE',
  VerifyEmailOrReverifyPhone: 'REQUIRE_VERIFIED_EMAIL_OR_REVERIFIED_PHONE',
  ReverifyEmailOrPhone: 'REQUIRE_REVERIFIED_EMAIL_OR_REVERIFIED_PHONE',
} as const;

/** `premium_type` of an account. Classic is what Nitro was at first, some people still have it. */
export const NitroType = {
  None: 0,
  Classic: 1,
  Nitro: 2,
  Basic: 3,
} as const;

// Billing

export const PaymentSourceType = {
  Unknown: 0,
  Card: 1,
  PayPal: 2,
  Giropay: 3,
  Sofort: 4,
  Przelewy24: 5,
  SepaDebit: 6,
  PaysafeCard: 7,
  GCash: 8,
  GrabPay: 9,
  MoMo: 10,
  Venmo: 11,
  GoPay: 12,
  KakaoPay: 13,
  Bancontact: 14,
  Eps: 15,
  Ideal: 16,
  CashApp: 17,
  Apple: 18,

  /** The balance of gift cards. */
  Wallet: 19,

  Pix: 20,
  PixAutomatico: 21,
} as const;

/** Who takes the money. */
export const PaymentGateway = {
  Stripe: 1,
  Braintree: 2,
  Apple: 3,
  Google: 4,
  Adyen: 5,
  ApplePartner: 6,

  /** Orbs, which aren't money. */
  VirtualCurrency: 8,

  AppleAdvancedCommerce: 9,
  GiftCards: 10,
} as const;

export const PaymentStatus = {
  Pending: 0,
  Completed: 1,
  Failed: 2,
  Reversed: 3,
  Refunded: 4,
  Canceled: 5,
} as const;

export const SubscriptionType = {
  Nitro: 1,
  Guild: 2,
  Application: 3,
  GameServer: 4,
  Gift: 5,
} as const;

export const SubscriptionStatus = {
  Unpaid: 0,
  Active: 1,
  PastDue: 2,
  Canceled: 3,
  Ended: 4,
  AccountHold: 6,
  BillingRetry: 7,
  Paused: 8,
  PausePending: 9,
} as const;

export const PlanInterval = {
  Month: 1,
  Year: 2,
  Day: 3,
} as const;

export const ReceiptStatus = {
  Pending: 1,
  Paid: 2,
  Failed: 3,
  Canceled: 4,
  PartiallyRefunded: 5,
  Refunded: 6,
  Reversed: 7,
} as const;

export const ReceiptIcon = {
  Nitro: 1,
  NitroBasic: 2,
  Shop: 3,
  Application: 4,
  Product: 5,
} as const;

export const PaymentTag = {
  PartiallyRefunded: 1,
  Refunded: 2,
  Reversed: 3,
} as const;

export const RefundPolicy = {
  Nitro: 1,
  Gift: 2,
  Application: 3,
  Collectible: 4,
  GameItem: 5,
} as const;

export const GameItemStatus = {
  Claimed: 1,
  Unclaimed: 2,
  Redeemed: 3,
  Failed: 4,
  Unredeemed: 5,
  Refunded: 6,
} as const;

/** The plans that Discord sells itself, for each length of time. Plans of `None` are for boosts without Nitro. */
export const SubscriptionPlanId = {
  BasicMonth: '978380692553465866',
  BasicYear: '1024422698568122368',
  ClassicMonth: '511651871736201216',
  ClassicYear: '511651876987469824',
  NitroMonth: '511651880837840896',
  Nitro3Months: '642251038925127690',
  Nitro6Months: '944037208325619722',
  NitroYear: '511651885459963904',
  LegacyMonth: '511651856145973248',
  LegacyYear: '511651860671627264',
  GroupMonth: '1432523012455792640',
  BoostMonth: '590665532894740483',
  Boost3Months: '944037355453415424',
  Boost6Months: '944037391444738048',
  BoostYear: '590665538238152709',
  NoneMonth: '628379151761408000',
  None3Months: '944265614527037440',
  None6Months: '944265636643602432',
  NoneYear: '628381571568631808',
} as const;

/** What Nitro is in the store. */
export const NitroSkuId = {
  Basic: '978380684370378762',
  Classic: '521846918637420545',
  Nitro: '521847234246082599',
} as const;

export const GiftCodeFlags = {
  /** It can only be accepted with a way to pay. */
  PaymentSourceRequired: 1 << 0,

  /** Not for people who have Nitro. */
  NoExistingSubscription: 1 << 1,

  /** The one who bought it can't use it. */
  NotForSelf: 1 << 2,
} as const;

/** The app that Nitro belongs to. */
export const NITRO_APPLICATION_ID = '521842831262875670';

// Profiles

/** Discord's own badges. Each one stands for all of its levels. */
export const BadgeId = {
  Nitro: 1,
  Partner: 2,
  CertifiedModerator: 3,
  HypeSquad: 4,
  HypeSquadBravery: 5,
  HypeSquadBrilliance: 6,
  HypeSquadBalance: 7,
  BugHunter: 8,
  BugHunterGold: 9,
  VerifiedDeveloper: 10,
  EarlySupporter: 11,
  ServerBooster: 12,
  LegacyUsername: 13,
  QuestCompleted: 14,
  AprilFools2026: 15,
  Orbs: 16,
  Gifting: 17,
  AccountAge: 18,
  Streaming: 19,
  GameTime: 20,
  GameVariety: 21,
  Staff: 22,
  OrbVoid: 23,
} as const;

export type BadgeId = (typeof BadgeId)[keyof typeof BadgeId];

export const BadgeRarity = {
  Common: 1,
  Rare: 2,
  Epic: 3,
  Mythic: 5,
} as const;

export type BadgeRarity = (typeof BadgeRarity)[keyof typeof BadgeRarity];

/** What people have to allow before Discord counts what they play. */
export const PERSONALIZATION_CONSENT = 'personalization';

/** What the numbers of a badge count. Discord has more, this is the only one that gets its own text. */
export const BADGE_STAT_BURNT_ORBS = 'burnt_orbs';

/** The cards on the board of a profile. */
export const ProfileWidgetType = {
  FavoriteGames: 'favorite_games',
  PlayedGames: 'played_games',
  CurrentGames: 'current_games',
  WantToPlayGames: 'want_to_play_games',

  /** What the user does in an app or a game. */
  Application: 'application',

  Clips: 'clips_gallery',
} as const;

/** The widgets with games in them that the user picks. */
export type GameWidgetType =
  | typeof ProfileWidgetType.FavoriteGames
  | typeof ProfileWidgetType.PlayedGames
  | typeof ProfileWidgetType.CurrentGames
  | typeof ProfileWidgetType.WantToPlayGames;

/** How many games each widget can have. It's also the order they're offered in. */
export const MAX_WIDGET_GAMES: Record<GameWidgetType, number> = {
  favorite_games: 1,
  played_games: 20,
  current_games: 5,
  want_to_play_games: 20,
};

export const MAX_PROFILE_WIDGETS = 10;

/** What the user can write about their favorite game, in characters. */
export const MAX_WIDGET_COMMENT_LENGTH = 200;

/** On one game. */
export const MAX_GAME_TAGS = 20;

/** What the user can say about a game on their profile, in the groups of the menu. It can only have one skill level. */
export const GAME_TAGS = {
  skillLevel: ['casual', 'intermediate', 'expert', 'better_than_you'],
  rating: ['obsessed', 'love_it', 'kind_of_love_it', 'kind_of_hate_it', 'rage_quitting'],
  lookingFor: ['looking_for_group', 'open_to_play', 'looking_for_tips', 'open_to_teach', 'looking_to_discuss'],
} as const;

export const WishlistVisibility = {
  Private: 0,
  Public: 1,
} as const;

export type WishlistVisibility = (typeof WishlistVisibility)[keyof typeof WishlistVisibility];

/** What kind of thing is on a wishlist. */
export const SkuProductLine = {
  Nitro: 1,

  /** Decorations, profile effects, nameplates and frames. */
  Collectibles: 7,

  /** Something in a game. */
  GameItem: 14,
} as const;

/** How an app belongs to a game. */
export const LinkedGameType = {
  Linked: 1,
  Official: 2,
} as const;

/** What the shop has for profiles and names. */
export const CollectibleType = {
  AvatarDecoration: 0,
  ProfileEffect: 1,
  Nameplate: 2,
  ProfileFrame: 3,
} as const;

/** How the user got something from the shop. Only what this client uses itself. */
export const CollectiblePurchaseType = {
  /** Came with Nitro, and can only be used with it. */
  Nitro: 7,
} as const;

/** What an entry of someone's recent activity is about. */
export const RecentActivityType = {
  PlayedGame: 1,
  WatchedMedia: 2,
  TopGame: 3,
  ListenedSession: 5,
  LaunchedActivity: 8,
} as const;

/** What someone listened to, as `media_type`. */
export const ListenedMediaType = {
  Song: 1,
  Podcast: 2,
} as const;

/** What else an entry of someone's recent activity says. */
export const ActivityTrait = {
  FirstTime: 1,
  DurationSeconds: 2,
  IsLive: 3,
  AggregateRange: 4,

  /** They came back to it after a while. */
  Resurrected: 5,

  Marathon: 6,
  NewRelease: 7,
  StreakDays: 8,
  Trending: 9,
} as const;

export const GamePlatform = {
  Desktop: 0,
  Xbox: 1,
  PlayStation: 2,
  Ios: 3,
  Android: 4,
  Nintendo: 5,
  Linux: 6,
  MacOs: 7,
  Roblox: 8,
} as const;

// Synced settings

export const SettingsType = {
  Preloaded: 1,
  Frecency: 2,
} as const;

/**
 * How long to wait before settings are saved, in milliseconds, so changes that come together are one request. Discord
 * has strict limits for it.
 */
export const SaveDelay = {
  /** For something the user does now and then, like a switch in the settings. */
  Rare: 0,

  /** For something they do a few times in a row, like moving a slider. */
  Often: 10 * SECOND,

  Slow: 20 * SECOND,

  /** For what the client does by itself. */
  Automatic: 30 * SECOND,

  Daily: DAY,
} as const;

/** How the emoji of a typing indicator move. */
export const TypingAnimation = { None: 0, Pulse: 1, Ring: 2, Wave: 3 } as const;

/** The text of a typing indicator, in place of "is typing...". */
export const TypingSuggestion = {
  Typing: 0,
  Yapping: 1,
  Venting: 2,
  Oversharing: 3,
  Barking: 4,
  Babbling: 5,
  Daydreaming: 6,
  Meowing: 7,
  Purring: 8,
  Chirping: 9,
  Keysmashing: 10,
  Thinking: 11,
  Squeaking: 12,
} as const;

export const SpoilerRendering = {
  OnClick: 'ON_CLICK',

  /** Shown in channels where the user can delete messages. */
  IfModerator: 'IF_MODERATOR',

  Always: 'ALWAYS',
} as const;

export type SpoilerRendering = (typeof SpoilerRendering)[keyof typeof SpoilerRendering];

export const StickerAnimation = {
  Always: 0,
  OnInteraction: 1,
  Never: 2,
} as const;

export type StickerAnimation = (typeof StickerAnimation)[keyof typeof StickerAnimation];

/** Whose pictures Discord checks. */
export const ExplicitContentFilter = {
  Nobody: 0,
  NonFriends: 1,
  Everyone: 2,
} as const;

export type ExplicitContentFilter = (typeof ExplicitContentFilter)[keyof typeof ExplicitContentFilter];

/** Who can send the user a friend request. */
export const FriendSourceFlags = {
  MutualFriends: 1 << 1,
  MutualGuilds: 1 << 2,
  Everyone: 1 << 3,
} as const;

// Notifications and unreads

export const HighlightLevel = {
  Default: 0,
  Off: 1,
  On: 2,
} as const;

export const NotificationLevel = {
  AllMessages: 0,
  OnlyMentions: 1,
  Nothing: 2,
  Inherit: 3,
} as const;

export const ChannelOverrideFlags = {
  UnreadsOnlyMentions: 1 << 9,
  UnreadsAllMessages: 1 << 10,

  /** Pinned to the top of the channel list or the DMs. */
  Favorited: 1 << 11,

  OptInEnabled: 1 << 12,

  /** Whether a new post in a forum notifies. Without one of these it's when every message does. */
  NewPostsOff: 1 << 13,

  NewPostsOn: 1 << 14,
} as const;

export const GuildSettingsFlags = {
  UnreadsAllMessages: 1 << 11,
  UnreadsOnlyMentions: 1 << 12,
  OptInChannelsOff: 1 << 13,
  OptInChannelsOn: 1 << 14,
} as const;

/** Notification settings that are the same in every server. */
export const NotificationFlags = {
  /** Unreads have their own setting. Without it, every message makes a channel unread. */
  UseNewNotifications: 1 << 4,

  /** Messages that notify add to the number of their channel, also when they don't mention the user. */
  MentionOnAllMessages: 1 << 5,
} as const;

export const ReadStateFlags = {
  IsGuildChannel: 1 << 0,
  IsThread: 1 << 1,

  /** None of the counted messages mention the user, see `MentionOnAllMessages`. */
  IsMentionLowImportance: 1 << 2,
} as const;

export const ReadStateType = {
  Channel: 0,
  GuildEvent: 1,
  NotificationCenter: 2,
  GuildHome: 3,
  GuildOnboardingQuestion: 4,
  MessageRequests: 5,
} as const;

// Pages of Discord

/** Articles of the help center by their id. */
export const HelpArticle = {
  AgeChecks: '30326565624343',
  AgeRestrictedContent: '115000084051#h_5206f3f2-0ee4-4380-b50a-25319e45bc7c',
  AgeRestrictedServers: '1500005292701',
  AnnouncementChannels: '360032008192',
  AutoMod: '4421269296535',
  AutoModPatterns: '10069840290711',
  GuildBanner: '360028716472',
  InviteBackground: '4415841146391',
  Birthday: '360040724612',
  Community: '360047132851',
  CommunityGuidelines: '360035969312',
  DiscoveryGuidelines: '4409308485271',
  CrunchyrollConnection: '9929188048023',
  CustomTypingIndicator: '42962943077271',
  DisplayNameStyles: '33833879643927',
  Encryption: '25968222946071',
  FavoritesServer: '38810584460439',
  ForcedColors: '1500010454681',
  HiddenMedia: '18210995019671',
  Highlights: '5304469213079',
  Integrations: '15104189280151',
  Invites: '208866998',
  KeyboardNavigation: '1500000056121',
  LimitedAccess: '6461420677527',
  LinkedChannels: '29216887858967',
  LinkedRoles: '8063233404823',
  MemberApplications: '29729107418519',
  MessageNotDelivered: '360060145013',
  MicrophoneInChrome: '205093487',
  MicrophoneInFirefox: '204392448',
  PausedInvites: '8458903738647',
  Permissions: '206029707',
  PlayStationConnection: '4419534960919',
  QuickSwitcher: '115000070311',
  RaidReports: '10989121220631',
  RecentActivity: '7931156448919',
  ReducedMotion: '360040613412',
  RestrictedUsers: '28084948873623',
  SensitiveContent: '115000068672',
  ServerBoosts: '360028038352',
  SpellCheck: '360000877191',
  ServerPrivacy: '7924992471191',
  ServerTags: '31444248479639',
  ServerTypes: '14078261239831',
  SocialLayerConnections: '27893392334359',
  SpotifyAutoPause: '115002872212',
  SpotifyConnection: '360000167212',
  StreamFailed: '360040816151',
  SystemMessages: '360036118732',
  Timeouts: '4413305239191',
  TwoFactor: '219576828',
  VanityUrl: '115001542132',
  Verification: '6181726888215',
  VoiceConnection: '115001310031',
  VoiceTroubleshooting: '360045138471',
  XboxConnection: '360003953831',
  Wishlists: '4403147417623#h_01K6DY1CJBBQHBFPETCDTJH',
  Nitro: '115000435108',
  StoreCountry: '39799791912087',
} as const;

/** Pages that open in the browser. */
export const DiscordURL = {
  Accessibility: 'https://discord.com/accessibility',
  Acknowledgements: 'https://discord.com/acknowledgements',
  ApiDocs: 'https://discord.com/developers/docs/intro',
  Careers: 'https://discord.com/careers',
  Billing: 'https://discord.com/settings/billing',
  Boosts: 'https://discord.com/settings/guild-boosting',
  CommunityTeam: 'https://support.discord.com/hc/en-us/requests/new?ticket_form_id=360000168511',
  DeveloperTeams: 'https://discord.com/developers/teams',
  GiftInventory: 'https://discord.com/settings/inventory',
  Guidelines: 'https://discord.com/guidelines',
  HarmfulLinks: 'https://dis.gd/phish',
  MonetizationTransfer: 'https://creator-support.discord.com/hc/en-us/articles/12653663868823',
  Nitro: 'https://discord.com/nitro',
  PaidTerms: 'https://discord.com/terms/paid-services-terms',
  Policies: 'https://discord.com/safety/360043709612-our-policies',
  Privacy: 'https://discord.com/privacy',
  Scams: 'https://discord.com/safety/understanding-and-avoiding-common-scams',
  Status: 'https://discordstatus.com',
  Subscriptions: 'https://discord.com/settings/subscriptions',
  Support: 'https://support.discord.com',
  Terms: 'https://discord.com/terms',
  TermsSummary: 'https://discord.com/safety/important-policy-updates',
  OnboardingExamples: 'https://support.discord.com/hc/en-us/articles/10394859532823',
} as const;
