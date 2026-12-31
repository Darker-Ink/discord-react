import type { GuildSettings } from '@core/types';
import { createEventStore } from './createEventStore';

/** The key of the settings for direct messages. */
export const DIRECT_MESSAGES = '@me';

export interface GuildSettingsState {
  /** Notification settings and mutes by server id. */
  settings: Record<string, GuildSettings>;
}

const toEntry = (settings: GuildSettings) => [settings.guild_id ?? DIRECT_MESSAGES, settings] as const;

export const createGuildSettingsStore = createEventStore<GuildSettingsState>({
  initialState: { settings: {} },
  handlers: {
    READY: (_state, { guildSettings }) => ({ settings: Object.fromEntries(guildSettings.map(toEntry)) }),

    USER_GUILD_SETTINGS_UPDATE: ({ settings }, update) => ({
      settings: { ...settings, ...Object.fromEntries([toEntry(update)]) },
    }),

    LOGOUT: () => ({ settings: {} }),
  },
});
