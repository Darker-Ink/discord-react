import { GuildSettingsFlags, NotificationLevel, Routes } from '@core/constants';
import { chunk } from '@core/lib';
import { getOverride } from '@core/unreads';
import type { ChannelOverride, GuildSettings } from '@core/types';
import type { ActionContext } from './context';
import { createMute } from './createMute';

const MAX_READ_STATES = 100;

const keyByChannel = (overrides: ChannelOverride[]) => {
  return Object.fromEntries(overrides.map((override) => [override.channel_id, override]));
};

const createDefaultSettings = (guildId: string): GuildSettings => ({
  guild_id: guildId,
  channel_overrides: [],
  message_notifications: NotificationLevel.Inherit,
  muted: false,
  mute_config: null,
  suppress_everyone: false,
  suppress_roles: false,
  hide_muted_channels: false,
});

const createDefaultOverride = (channelId: string): ChannelOverride => ({
  channel_id: channelId,
  collapsed: false,
  message_notifications: NotificationLevel.Inherit,
  muted: false,
  mute_config: null,
});

export const createGuildActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const getSettings = (guildId: string) => {
    return stores.guildSettings.getState().settings[guildId] ?? createDefaultSettings(guildId);
  };

  const updateSettings = async (
    guildId: string,
    update: Partial<Omit<GuildSettings, 'channel_overrides'>>,
    overrides: ChannelOverride[] = [],
  ) => {
    const previous = getSettings(guildId);
    const changedIds = new Set(overrides.map(({ channel_id: id }) => id));
    const others = previous.channel_overrides.filter(({ channel_id: id }) => !changedIds.has(id));

    dispatcher.dispatch('USER_GUILD_SETTINGS_UPDATE', {
      ...previous,
      ...update,
      channel_overrides: [...others, ...overrides],
    });

    try {
      await rest.patch(Routes.me.guildSettings(guildId), {
        body: { ...update, ...(overrides.length > 0 && { channel_overrides: keyByChannel(overrides) }) },
      });
    } catch {
      dispatcher.dispatch('USER_GUILD_SETTINGS_UPDATE', previous);
    }
  };

  const updateChannels = (guildId: string, channelIds: string[], update: Partial<ChannelOverride>) => {
    const settings = getSettings(guildId);

    const overrides = channelIds.map((id) => ({
      ...(getOverride(settings, id) ?? createDefaultOverride(id)),
      ...update,
    }));

    return updateSettings(guildId, {}, overrides);
  };

  return {
    setMuted: (guildId: string, muted: boolean, duration: number | null = null) => {
      return updateSettings(guildId, createMute(muted, duration));
    },

    /** Use `DIRECT_MESSAGES` as the server for DMs. */
    setChannelMuted: (guildId: string, channelId: string, muted: boolean, duration: number | null = null) => {
      return updateChannels(guildId, [channelId], createMute(muted, duration));
    },

    /** `level` is one of `NotificationLevel`. */
    setNotificationLevel: (guildId: string, level: number) => {
      return updateSettings(guildId, { message_notifications: level });
    },

    setChannelNotificationLevel: (guildId: string, channelId: string, level: number) => {
      return updateChannels(guildId, [channelId], { message_notifications: level });
    },

    setMutedChannelsHidden: (guildId: string, hidden: boolean) => {
      return updateSettings(guildId, { hide_muted_channels: hidden });
    },

    /** Shows every channel, or only the ones the user picked in "Channels & Roles". */
    setAllChannelsShown: (guildId: string, shown: boolean) => {
      const { OptInChannelsOff, OptInChannelsOn } = GuildSettingsFlags;
      const flags = (getSettings(guildId).flags ?? 0) & ~(OptInChannelsOff | OptInChannelsOn);

      return updateSettings(guildId, { flags: flags | (shown ? OptInChannelsOff : OptInChannelsOn) });
    },

    setCategoryCollapsed: (guildId: string, channelId: string, collapsed: boolean) => {
      return updateChannels(guildId, [channelId], { collapsed });
    },

    setCategoriesCollapsed: (guildId: string, channelIds: string[], collapsed: boolean) => {
      return updateChannels(guildId, channelIds, { collapsed });
    },

    /** Marks every channel as read. */
    markRead: async (channelIds: string[]) => {
      const { channels } = stores.channels.getState();

      const readStates = channelIds.flatMap((id) => {
        const messageId = channels[id]?.last_message_id;

        return messageId ? [{ channel_id: id, message_id: messageId, read_state_type: 0 }] : [];
      });

      for (const { channel_id: channelId, message_id: messageId } of readStates) {
        dispatcher.dispatch('MESSAGE_ACK', { channel_id: channelId, message_id: messageId });
      }

      for (const part of chunk(readStates, MAX_READ_STATES)) {
        // If it fails, the next one that works covers it.
        await rest.post(Routes.readStates.bulk, { body: { read_states: part } }).catch(() => undefined);
      }
    },
  };
};
