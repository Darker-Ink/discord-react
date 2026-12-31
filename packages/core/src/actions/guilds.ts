import { Opcode } from '@core/gateway';
import { getOverride } from '@core/unreads';
import { NotificationLevel, type ChannelOverride, type GuildSettings } from '@core/types';
import type { ActionContext } from './context';

const MAX_REQUESTED_MEMBERS = 100;
const REQUEST_DELAY = 50;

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
    override?: ChannelOverride,
  ) => {
    const previous = getSettings(guildId);
    const others = previous.channel_overrides.filter(({ channel_id: id }) => id !== override?.channel_id);

    dispatcher.dispatch('USER_GUILD_SETTINGS_UPDATE', {
      ...previous,
      ...update,
      channel_overrides: override ? [...others, override] : others,
    });

    try {
      await rest.patch(`/users/@me/guilds/${guildId}/settings`, {
        body: { ...update, ...(override && { channel_overrides: { [override.channel_id]: override } }) },
      });
    } catch {
      dispatcher.dispatch('USER_GUILD_SETTINGS_UPDATE', previous);
    }
  };

  const updateChannel = (guildId: string, channelId: string, update: Partial<ChannelOverride>) => {
    const override = getOverride(getSettings(guildId), channelId) ?? createDefaultOverride(channelId);

    return updateSettings(guildId, {}, { ...override, ...update });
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

    /** Big servers only send typing and all messages while they're open. */
    subscribe: (guildId: string, channelId: string) => {
      gateway.send(Opcode.GuildSubscriptionsBulk, {
        subscriptions: {
          [guildId]: { typing: true, threads: true, activities: true, channels: { [channelId]: [[0, 99]] } },
        },
      });
    },

    setMuted: (guildId: string, muted: boolean) => updateSettings(guildId, { muted, mute_config: null }),

    setChannelMuted: (guildId: string, channelId: string, muted: boolean) => {
      return updateChannel(guildId, channelId, { muted, mute_config: null });
    },

    setCategoryCollapsed: (guildId: string, channelId: string, collapsed: boolean) => {
      return updateChannel(guildId, channelId, { collapsed });
    },

    /** Marks every channel as read. */
    markRead: (channelIds: string[]) => {
      const { channels } = stores.channels.getState();

      const readStates = channelIds.flatMap((id) => {
        const messageId = channels[id]?.last_message_id;

        return messageId ? [{ channel_id: id, message_id: messageId, read_state_type: 0 }] : [];
      });

      for (const { channel_id: channelId, message_id: messageId } of readStates) {
        dispatcher.dispatch('MESSAGE_ACK', { channel_id: channelId, message_id: messageId });
      }

      return rest.post('/read-states/ack-bulk', { body: { read_states: readStates } });
    },
  };
};
