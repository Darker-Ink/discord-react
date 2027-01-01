import {
  ActivityRestriction,
  ContentRedaction,
  DmSpamFilter,
  ExplicitContentFilter,
  FriendSourceFlags,
  HourCycle,
  InboxTab,
  InGameDms,
  ProfileVisibility,
  ReactionNotifications,
  SaveDelay,
  SpoilerRendering,
  StickerAnimation,
  UIDensity,
} from '@core/constants';
import { idList, optionalToggle, plain, renamed, toggle, wrapped } from './defineSetting';
import type { UserSettings } from './messages';

const NO_SECTIONS: string[] = [];

const ANYONE = FriendSourceFlags.MutualFriends | FriendSourceFlags.MutualGuilds | FriendSourceFlags.Everyone;

const UNSET_REDACTION = ContentRedaction.UNSET_EXPLICIT_CONTENT_REDACTION;

/** Every setting of the account that the client uses. What's only for phones, ads or quests isn't in here. */
export const settingDefinitions = {
  // Text and images

  convertEmoticons: toggle('textAndImages', 'convertEmoticons', true),
  messageDisplayCompact: toggle('textAndImages', 'messageDisplayCompact', false),

  /** Avatars in the compact mode. */
  displayCompactAvatars: toggle('textAndImages', 'displayCompactAvatars', false),

  inlineAttachmentMedia: toggle('textAndImages', 'inlineAttachmentMedia', true),
  inlineEmbedMedia: toggle('textAndImages', 'inlineEmbedMedia', true),
  renderEmbeds: toggle('textAndImages', 'renderEmbeds', true),
  renderReactions: toggle('textAndImages', 'renderReactions', true),
  renderSpoilers: wrapped('textAndImages', 'renderSpoilers', SpoilerRendering.OnClick as SpoilerRendering),
  gifAutoPlay: toggle('textAndImages', 'gifAutoPlay', true),
  animateEmoji: toggle('textAndImages', 'animateEmoji', true),
  animateStickers: wrapped('textAndImages', 'animateStickers', StickerAnimation.Always as StickerAnimation),
  viewImageDescriptions: toggle('textAndImages', 'viewImageDescriptions', false),
  useThreadSidebar: toggle('textAndImages', 'useThreadSidebar', true),

  /** Emoji, mentions and markdown look right while they're typed. */
  previewMarkdown: toggle('textAndImages', 'useRichChatInput', true),

  useLegacyChatInput: toggle('textAndImages', 'useLegacyChatInput', false),
  showCommandSuggestions: toggle('textAndImages', 'showCommandSuggestions', true),
  includeStickersInAutocomplete: toggle('textAndImages', 'includeStickersInAutocomplete', false),
  includeSoundmojiInAutocomplete: toggle('textAndImages', 'includeSoundmojiInAutocomplete', true),
  includeGameMentionsInAutocomplete: toggle('textAndImages', 'includeGameMentionsInAutocomplete', true),
  enableTtsCommand: toggle('textAndImages', 'enableTtsCommand', true),
  viewNsfwCommands: toggle('textAndImages', 'viewNsfwCommands', false),
  viewNsfwGuilds: toggle('textAndImages', 'viewNsfwGuilds', false),
  isCrossDmSearchEnabled: toggle('textAndImages', 'isCrossDmSearchEnabled', false),

  /** One of the skin tone emojis, or empty for yellow. */
  skinTone: wrapped('textAndImages', 'diversitySurrogate', '' as string, SaveDelay.Often),

  emojiPickerCollapsedSections: plain('textAndImages', 'emojiPickerCollapsedSections', NO_SECTIONS),
  stickerPickerCollapsedSections: plain('textAndImages', 'stickerPickerCollapsedSections', NO_SECTIONS),
  soundboardPickerCollapsedSections: plain('textAndImages', 'soundboardPickerCollapsedSections', NO_SECTIONS),

  explicitContentFilter: wrapped(
    'textAndImages',
    'explicitContentFilter',
    ExplicitContentFilter.NonFriends as ExplicitContentFilter,
  ),

  /** The one that the inbox opens with. */
  inboxTab: plain('inbox', 'currentTab', InboxTab.UNREADS, { delay: SaveDelay.Often }),

  isInboxTutorialRead: plain('inbox', 'viewedTutorial', false),

  /** `DEFAULT_UNSET` is what Discord thinks fits the account. */
  dmSpamFilter: plain('textAndImages', 'dmSpamFilterV2', DmSpamFilter.DEFAULT_UNSET),

  explicitContent: plain('textAndImages', 'explicitContentSettings', {
    explicitContentGuilds: UNSET_REDACTION,
    explicitContentFriendDm: UNSET_REDACTION,
    explicitContentNonFriendDm: UNSET_REDACTION,
  }),

  goreContent: plain('textAndImages', 'goreContentSettings', {
    goreContentGuilds: UNSET_REDACTION,
    goreContentFriendDm: UNSET_REDACTION,
    goreContentNonFriendDm: UNSET_REDACTION,
  }),

  // Appearance

  developerMode: plain('appearance', 'developerMode', false),
  darkSidebar: plain('appearance', 'darkSidebar', false),
  timestampHourCycle: plain('appearance', 'timestampHourCycle', HourCycle.AUTO),

  uiDensity: plain('appearance', 'uiDensity', UIDensity.UI_DENSITY_DEFAULT, {
    unset: UIDensity.UI_DENSITY_UNSET_UI_DENSITY,
  }),

  // Notifications

  quietMode: toggle('notifications', 'quietMode', false),
  reactionNotifications: plain('notifications', 'reactionNotifications', ReactionNotifications.NOTIFICATIONS_ENABLED),
  contextualMentionBadgeColors: toggle('notifications', 'contextualMentionBadgeColors', false),
  friendOnlineNotifications: toggle('notifications', 'enableFriendOnlineNotifications', true),
  friendAnniversaryNotifications: toggle('notifications', 'enableFriendAnniversaryNotifications', true),
  profileUpdateNotifications: toggle('notifications', 'enableProfileUpdatesNotifications', true),
  serverTrendingNotifications: toggle('notifications', 'enableServerTrendingNotifications', true),
  serverEventNotifications: toggle('notifications', 'enableUpcomingServerEventNotifications', true),
  notifyFriendsOnGoLive: toggle('notifications', 'notifyFriendsOnGoLive', false),
  notifyFriendsOnComeOnline: toggle('notifications', 'notifyFriendsOnComeOnline', true),
  notifyFriendsOnProfileUpdate: toggle('notifications', 'notifyFriendsOnProfileUpdate', true),
  notifyFriendsOnCustomStatusUpdate: toggle('notifications', 'notifyFriendsOnCustomStatusUpdate', true),
  notifyServerMembersOnGoLive: toggle('notifications', 'notifyServerMembersOnGoLive', true),

  /** In milliseconds since 1970, or 0. */
  focusModeExpiresAt: plain('notifications', 'focusModeExpiresAtMs', 0n),

  // Privacy

  /** Servers whose members can't send the user a DM. */
  restrictedGuildIds: idList('privacy', 'restrictedGuildIds'),

  /** The same for servers the user joins later. */
  defaultGuildsRestricted: renamed(
    toggle('privacy', 'defaultGuildsRestrictedV2', false),
    plain('privacy', 'defaultGuildsRestricted', false),
    (settings) => settings?.privacy?.defaultGuildsRestrictedV2 !== undefined,
  ),

  /** Servers where DMs from strangers don't become message requests. */
  messageRequestRestrictedGuildIds: idList('privacy', 'messageRequestRestrictedGuildIds'),

  defaultMessageRequestRestricted: toggle('privacy', 'defaultMessageRequestRestricted', false),

  /** Servers that don't see what the user is playing. */
  activityRestrictedGuildIds: idList('privacy', 'activityRestrictedGuildIds'),

  activityJoiningRestrictedGuildIds: idList('privacy', 'activityJoiningRestrictedGuildIds'),

  defaultGuildsActivityRestricted: plain(
    'privacy',
    'defaultGuildsActivityRestrictedV2',
    ActivityRestriction.ACTIVITY_STATUS_OFF,
    { unset: ActivityRestriction.ACTIVITY_STATUS_UNSET },
  ),

  /** `FriendSourceFlags` */
  friendSourceFlags: wrapped('privacy', 'friendSourceFlags', ANYONE as number),

  profileVisibility: plain('privacy', 'profileVisibility', ProfileVisibility.FRIENDS_AND_ALL_GUILDS, {
    unset: ProfileVisibility.UNSET,
  }),

  hideLegacyUsername: toggle('privacy', 'hideLegacyUsername', false),

  /** Undefined until the user picks something. Then it's hidden for teens. */
  hideFriendRequestNotes: optionalToggle('privacy', 'hideFriendRequestNotes'),

  allowGameFriendDms: toggle('privacy', 'allowGameFriendDmsInDiscord', true),

  inGameDms: plain('privacy', 'slayerSdkReceiveDmsInGame', InGameDms.SLAYER_SDK_RECEIVE_IN_GAME_DMS_ALL, {
    unset: InGameDms.SLAYER_SDK_RECEIVE_IN_GAME_DMS_UNSET,
  }),

  allowActivityJoinFriends: toggle('privacy', 'allowActivityPartyPrivacyFriends', true),
  allowActivityJoinVoiceChannel: toggle('privacy', 'allowActivityPartyPrivacyVoiceChannel', true),

  /** Keep Discord from using what the user does for ads, and what it gets from others. */
  adActivityOptOut: toggle('privacy', 'dropsOptedOut', false),

  adThirdPartyDataOptOut: toggle('privacy', 'quests3PDataOptedOut', false),
  nonSpamRetrainingOptIn: toggle('privacy', 'nonSpamRetrainingOptIn', false),
  ignoreProfileSpeedbumpDisabled: plain('safetySettings', 'ignoreProfileSpeedbumpDisabled', false),

  // Voice

  /** In seconds. */
  afkTimeout: wrapped('voiceAndVideo', 'afkTimeout', 60 as number),

  alwaysPreviewVideo: toggle('voiceAndVideo', 'alwaysPreviewVideo', false),
  disableStreamPreviews: toggle('voiceAndVideo', 'disableStreamPreviews', false),
  streamNotificationsEnabled: toggle('voiceAndVideo', 'streamNotificationsEnabled', true),

  /** From 0 to 100. */
  soundboard: plain('voiceAndVideo', 'soundboardSettings', { volume: 100 }, { delay: SaveDelay.Often }),

  soundmojiVolume: wrapped('voiceAndVideo', 'soundmojiVolume', 100 as number, SaveDelay.Often),

  rtcPanelShowVoiceStates: toggle('debug', 'rtcPanelShowVoiceStates', false),
  allowClipVoiceRecording: toggle('clips', 'allowVoiceRecording', true),

  // Other

  /** Whether others see what the user is playing. */
  showCurrentGame: toggle('status', 'showCurrentGame', true),

  /** Like `de` or `en-US`. Empty until the user picks one. */
  locale: wrapped('localization', 'locale', '' as string),

  /** Like `getTimezoneOffset`. The client keeps it right by itself. */
  timezoneOffset: wrapped('localization', 'timezoneOffset', 0 as number),

  /** On for everyone who has favorites, until they turn it off. */
  showFavoritesServer: {
    ...toggle('favorites', 'guildVisible', false),

    get: (settings: UserSettings | null) =>
      settings?.favorites?.guildVisible?.value ?? Object.keys(settings?.favorites?.favoriteChannels ?? {}).length > 0,
  },

  installShortcutDesktop: toggle('gameLibrary', 'installShortcutDesktop', false),
  installShortcutStartMenu: toggle('gameLibrary', 'installShortcutStartMenu', true),
  disableGamesTab: toggle('gameLibrary', 'disableGamesTab', false),
};

type Definitions = typeof settingDefinitions;

export type UserSettingName = keyof Definitions;

export type UserSettingValue<Name extends UserSettingName> = ReturnType<Definitions[Name]['get']>;

/** The user's choice, or Discord's default. Lists and objects stay the same until they change. */
export const getUserSetting = <Name extends UserSettingName>(settings: UserSettings | null, name: Name) => {
  return settingDefinitions[name].get(settings) as UserSettingValue<Name>;
};
