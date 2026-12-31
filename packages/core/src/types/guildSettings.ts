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

/** What makes a sound in a thread. Without one of these it's what its channel does. */
export const ThreadMemberFlags = {
  AllMessages: 1 << 1,
  OnlyMentions: 1 << 2,
  Nothing: 1 << 3,
} as const;

export const GuildSettingsFlags = {
  UnreadsAllMessages: 1 << 11,
  UnreadsOnlyMentions: 1 << 12,
  OptInChannelsOff: 1 << 13,
  OptInChannelsOn: 1 << 14,
} as const;

export interface MuteConfig {
  /** Null when it's muted until it's turned back on. */
  end_time: string | null;

  selected_time_window?: number | null;
}

export interface Mutable {
  muted: boolean;
  mute_config?: MuteConfig | null;
}

export interface ChannelOverride extends Mutable {
  channel_id: string;
  collapsed: boolean;
  message_notifications: number;
  flags?: number;
}

export interface GuildSettings extends Mutable {
  /** Null for direct messages. */
  guild_id: string | null;

  channel_overrides: ChannelOverride[];
  message_notifications: number;
  suppress_everyone: boolean;
  suppress_roles: boolean;
  hide_muted_channels: boolean;
  flags?: number;
}
