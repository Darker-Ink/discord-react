import { Opcode } from '@core/gateway';
import { getOverride } from '@core/unreads';
import { GuildSettingsFlags, NotificationLevel, type ChannelOverride, type GuildSettings } from '@core/types';
import type { ActionContext } from './context';
import { createMute } from './createMute';

const MAX_REQUESTED_MEMBERS = 100;
const REQUEST_DELAY = 50;
const MAX_FOUND_MEMBERS = 10;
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

export const createGuildActions = ({ rest, gateway, dispatcher, stores }: ActionContext) => {
  /** User ids by server, until the next request goes out. */
  const wantedMembers = new Map<string, Set<string>>();

  /** Asked for before. Some of them left the server, so they never arrive. */
  const requestedMembers = new Set<string>();

  let requestTimer: ReturnType<typeof setTimeout> | undefined;

  const sendRequests = () => {
    for (const [guildId, userIds] of wantedMembers) {
      const ids = [...userIds];

      for (let start = 0; start < ids.length; start += MAX_REQUESTED_MEMBERS) {
        gateway.send(Opcode.RequestGuildMembers, {
          guild_id: [guildId],
          user_ids: ids.slice(start, start + MAX_REQUESTED_MEMBERS),
          presences: false,
        });
      }
    }

    wantedMembers.clear();
  };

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
      await rest.patch(`/users/@me/guilds/${guildId}/settings`, {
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

  // A new session doesn't know what was asked for.
  dispatcher.subscribe('READY', () => requestedMembers.clear());

  return {
    /** Gets members the client doesn't have, for their names and colors. Calls close together become one request. */
    requestMembers: (guildId: string, userIds: string[]) => {
      const known = stores.members.getState().members[guildId] ?? {};
      const missing = userIds.filter((id) => !(id in known) && !requestedMembers.has(`${guildId}:${id}`));

      if (missing.length === 0) {
        return;
      }

      const wanted = wantedMembers.get(guildId) ?? new Set();

      for (const id of missing) {
        wanted.add(id);
        requestedMembers.add(`${guildId}:${id}`);
      }

      wantedMembers.set(guildId, wanted);
      clearTimeout(requestTimer);
      requestTimer = setTimeout(sendRequests, REQUEST_DELAY);
    },

    /** Gets members with a name that starts with `query`. They arrive in the members store. */
    searchMembers: (guildId: string, query: string) => {
      gateway.send(Opcode.RequestGuildMembers, {
        guild_id: [guildId],
        query,
        limit: MAX_FOUND_MEMBERS,
        presences: true,
      });
    },

    /** Big servers only send typing and all messages while they're open. */
    subscribe: (guildId: string, channelId: string) => {
      gateway.send(Opcode.GuildSubscriptionsBulk, {
        subscriptions: {
          [guildId]: { typing: true, threads: true, activities: true, channels: { [channelId]: [[0, 99]] } },
        },
      });
    },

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

      for (let start = 0; start < readStates.length; start += MAX_READ_STATES) {
        const chunk = readStates.slice(start, start + MAX_READ_STATES);

        // If it fails, the next one that works covers it.
        await rest.post('/read-states/ack-bulk', { body: { read_states: chunk } }).catch(() => undefined);
      }
    },
  };
};
