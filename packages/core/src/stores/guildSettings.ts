import { DIRECT_MESSAGES } from '@core/constants';
import type { GuildSettings } from '@core/types';
import { omit } from '@core/lib';
import { createEventStore } from './createEventStore';

export interface GuildSettingsState {
  /** Notification settings and mutes by server id, `DIRECT_MESSAGES` for DMs. Missing for servers with the defaults. */
  settings: Record<string, GuildSettings>;

  /** The user's own ones of servers that they look at as a new member. Null when they had the defaults. */
  hidden: Record<string, GuildSettings | null>;

  /** `NotificationFlags`, for all servers. */
  accountFlags: number;
}

const toEntry = (settings: GuildSettings) => [settings.guild_id ?? DIRECT_MESSAGES, settings] as const;

export const createGuildSettingsStore = createEventStore<GuildSettingsState>({
  initialState: { settings: {}, hidden: {}, accountFlags: 0 },
  handlers: {
    READY: (_state, { guildSettings, notificationFlags }) => ({
      settings: Object.fromEntries(guildSettings.map(toEntry)),
      hidden: {},
      accountFlags: notificationFlags,
    }),

    USER_GUILD_SETTINGS_UPDATE: ({ settings, hidden }, update) => {
      const [id] = toEntry(update);

      return id in hidden ? { hidden: { ...hidden, [id]: update } } : { settings: { ...settings, [id]: update } };
    },

    NEW_MEMBER_VIEW_START: ({ settings, hidden }, { guildId }) => ({
      settings: omit(settings, guildId),
      hidden: { ...hidden, [guildId]: settings[guildId] ?? null },
    }),

    NEW_MEMBER_SETTINGS_CHANGE: ({ settings }, { guildId, settings: changed }) => ({
      settings: { ...settings, [guildId]: changed },
    }),

    NEW_MEMBER_VIEW_STOP: ({ settings, hidden }, { guildId }) => {
      const own = hidden[guildId];

      return {
        settings: own ? { ...settings, [guildId]: own } : omit(settings, guildId),
        hidden: omit(hidden, guildId),
      };
    },

    NOTIFICATION_SETTINGS_UPDATE: (_state, { flags }) => ({ accountFlags: flags }),

    LOGOUT: () => ({ settings: {}, hidden: {}, accountFlags: 0 }),
  },
});
