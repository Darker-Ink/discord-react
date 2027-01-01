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

  /** `ChannelOverrideFlags`. */
  flags?: number;
}

export interface GuildSettings extends Mutable {
  /** Null for direct messages. */
  guild_id: string | null;

  /** By channel id. */
  channel_overrides: Record<string, ChannelOverride>;

  message_notifications: number;
  suppress_everyone: boolean;
  suppress_roles: boolean;
  hide_muted_channels: boolean;
  mute_scheduled_events?: boolean;

  /** Whether phones get notifications. */
  mobile_push?: boolean;

  /** One of `HighlightLevel`. */
  notify_highlights?: number;

  /** `GuildSettingsFlags`. */
  flags?: number;

  version?: number;
}
