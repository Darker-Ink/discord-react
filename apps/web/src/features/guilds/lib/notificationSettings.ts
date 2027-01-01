import {
  ChannelOverrideFlags,
  GuildSettingsFlags,
  NotificationLevel as MessageNotifications,
  type Guild,
  type GuildSettings,
} from '@discord/core';

const GUILD_UNREAD_FLAGS = {
  all: GuildSettingsFlags.UnreadsAllMessages,
  onlyMentions: GuildSettingsFlags.UnreadsOnlyMentions,
};

const CHANNEL_UNREAD_FLAGS = {
  all: ChannelOverrideFlags.UnreadsAllMessages,
  onlyMentions: ChannelOverrideFlags.UnreadsOnlyMentions,
};

interface UnreadFlags {
  all: number;
  onlyMentions: number;
}

export interface MuteConfig {
  /** In seconds. -1 is until it's turned back on. */
  selected_time_window: number;

  end_time: string | null;
}

interface MuteSettings {
  muted: boolean;
  mute_config?: MuteConfig | null;
  message_notifications: number;
  flags?: number;
}

export type ChannelNotificationSettings = MuteSettings;

/** A server's notification settings the way Discord sends them, but with the channels by their id. */
export interface GuildNotificationSettings extends MuteSettings {
  suppress_everyone: boolean;
  suppress_roles: boolean;
  mute_scheduled_events: boolean;
  mobile_push: boolean;

  /** A `HighlightLevel`. */
  notify_highlights: number;

  channel_overrides: Record<string, ChannelNotificationSettings>;
}

const toMuteConfig = (config: GuildSettings['mute_config']): MuteConfig | null => {
  return config ? { end_time: config.end_time, selected_time_window: config.selected_time_window ?? -1 } : null;
};

/** Fills in the defaults for what the user never changed. */
export const toNotificationSettings = (
  settings: GuildSettings | undefined,
  guild: Pick<Guild, 'default_message_notifications'>,
): GuildNotificationSettings => {
  const { channel_overrides: overrides = {}, ...own }: Partial<GuildSettings> = settings ?? {};
  const level = own.message_notifications ?? MessageNotifications.Inherit;

  return {
    muted: false,
    suppress_everyone: false,
    suppress_roles: false,
    mute_scheduled_events: false,
    mobile_push: true,
    notify_highlights: 0,
    ...own,
    message_notifications: level === MessageNotifications.Inherit ? guild.default_message_notifications : level,

    channel_overrides: Object.fromEntries(
      Object.entries(overrides).map(([channelId, { mute_config: mute, ...override }]) => [
        channelId,
        { ...override, mute_config: toMuteConfig(mute) },
      ]),
    ),

    mute_config: toMuteConfig(own.mute_config),
  };
};

/** `mentionsAndUnreads` notifies like `mentions`, but still marks the channel as unread. */
export type NotificationLevel = 'all' | 'mentionsAndUnreads' | 'mentions' | 'nothing';

const MESSAGE_NOTIFICATIONS: Record<NotificationLevel, number> = {
  all: MessageNotifications.AllMessages,
  mentionsAndUnreads: MessageNotifications.OnlyMentions,
  mentions: MessageNotifications.OnlyMentions,
  nothing: MessageNotifications.Nothing,
};

const withUnreadFlag = (flags: number, options: UnreadFlags, flag: number) =>
  (flags & ~(options.all | options.onlyMentions)) | flag;

/** Accounts without separate unread settings leave the flags alone. */
const createLevelChange = (
  level: NotificationLevel,
  flags: number,
  options: UnreadFlags,
  hasUnreadSettings: boolean,
) => {
  const showsUnreads = level === 'all' || level === 'mentionsAndUnreads';

  return {
    message_notifications: MESSAGE_NOTIFICATIONS[level],
    ...(hasUnreadSettings && {
      flags: withUnreadFlag(flags, options, showsUnreads ? options.all : options.onlyMentions),
    }),
  };
};

const readLevel = (
  { message_notifications, flags = 0 }: MuteSettings,
  options: UnreadFlags,
  hasUnreadSettings: boolean,
): NotificationLevel => {
  switch (message_notifications) {
    case MessageNotifications.AllMessages:
      return 'all';

    case MessageNotifications.OnlyMentions:
      return hasUnreadSettings && (flags & options.all) !== 0 ? 'mentionsAndUnreads' : 'mentions';

    default:
      return 'nothing';
  }
};

export const getGuildLevel = (settings: GuildNotificationSettings, hasUnreadSettings: boolean) => {
  return readLevel(settings, GUILD_UNREAD_FLAGS, hasUnreadSettings);
};

export const createGuildLevelChange = (
  level: NotificationLevel,
  { flags = 0 }: GuildNotificationSettings,
  hasUnreadSettings: boolean,
) => createLevelChange(level, flags, GUILD_UNREAD_FLAGS, hasUnreadSettings);

const NO_OVERRIDE: ChannelNotificationSettings = {
  muted: false,
  message_notifications: MessageNotifications.Inherit,
};

export const getChannelOverride = ({ channel_overrides }: GuildNotificationSettings, channelId: string) => {
  return channel_overrides[channelId] ?? NO_OVERRIDE;
};

/** The channel's own level, or the server's when it has none. */
export const getChannelLevel = (settings: GuildNotificationSettings, channelId: string, hasUnreadSettings: boolean) => {
  const override = getChannelOverride(settings, channelId);

  return override.message_notifications === MessageNotifications.Inherit
    ? getGuildLevel(settings, hasUnreadSettings)
    : readLevel(override, CHANNEL_UNREAD_FLAGS, hasUnreadSettings);
};

export const createChannelLevelChange = (
  level: NotificationLevel,
  { flags = 0 }: ChannelNotificationSettings,
  hasUnreadSettings: boolean,
) => ({ muted: false, ...createLevelChange(level, flags, CHANNEL_UNREAD_FLAGS, hasUnreadSettings) });

/** What to send to make a channel follow the server again. */
export const createOverrideRemoval = (
  { flags = 0 }: ChannelNotificationSettings,
  hasUnreadSettings: boolean,
): ChannelNotificationSettings => ({
  ...NO_OVERRIDE,
  ...(hasUnreadSettings && { flags: withUnreadFlag(flags, CHANNEL_UNREAD_FLAGS, 0) }),
});

export const isMuted = ({ muted, mute_config }: MuteSettings) => {
  return muted && (!mute_config?.end_time || new Date(mute_config.end_time) > new Date());
};

export const hasOverride = (override: ChannelNotificationSettings) =>
  isMuted(override) ||
  override.message_notifications !== MessageNotifications.Inherit ||
  ((override.flags ?? 0) & (CHANNEL_UNREAD_FLAGS.all | CHANNEL_UNREAD_FLAGS.onlyMentions)) !== 0;
