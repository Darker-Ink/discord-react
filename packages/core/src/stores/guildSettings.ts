import { DIRECT_MESSAGES } from '@core/constants';
import type { GuildSettings } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GuildSettingsState {
  /** Notification settings and mutes by server id, `DIRECT_MESSAGES` for DMs. Missing for servers with the defaults. */
  settings: Record<string, GuildSettings>;

  /** `NotificationFlags`, for all servers. */
  accountFlags: number;
}

const toEntry = (settings: GuildSettings) => [settings.guild_id ?? DIRECT_MESSAGES, settings] as const;

export const createGuildSettingsStore = createEventStore<GuildSettingsState>({
  initialState: { settings: {}, accountFlags: 0 },
  handlers: {
    READY: (_state, { guildSettings, notificationFlags }) => ({
      settings: Object.fromEntries(guildSettings.map(toEntry)),
      accountFlags: notificationFlags,
    }),

    USER_GUILD_SETTINGS_UPDATE: ({ settings }, update) => ({
      settings: { ...settings, ...Object.fromEntries([toEntry(update)]) },
    }),

    NOTIFICATION_SETTINGS_UPDATE: (_state, { flags }) => ({ accountFlags: flags }),

    LOGOUT: () => ({ settings: {}, accountFlags: 0 }),
  },
});
