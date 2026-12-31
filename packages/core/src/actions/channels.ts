import { needsRead } from '@core/unreads';
import { getDaysSinceEpoch, isNewer } from '@core/lib';
import { createPingCheck } from '@core/stores/readStates';
import type { Channel, Message } from '@core/types';
import type { ActionContext } from './context';

/** Others see someone type for 10 seconds, so this keeps it going. */
const TYPING_INTERVAL = 8000;

export const createChannelActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const lastTyping = new Map<string, number>();

  const acknowledge = async (channelId: string, messageId: string) => {
    dispatcher.dispatch('MESSAGE_ACK', { channel_id: channelId, message_id: messageId });

    // If it fails, the next one that works covers it.
    await rest
      .post(`/channels/${channelId}/messages/${messageId}/ack`, {
        body: { token: null, last_viewed: getDaysSinceEpoch() },
      })
      .catch(() => undefined);
  };

  const isPing = createPingCheck(stores);

  const isUnread = (channel: Channel) => {
    const readState = stores.readStates.getState().readStates[channel.id];
    const guild = stores.guilds.getState().guilds[channel.guild_id ?? ''];

    return needsRead(channel, readState, guild);
  };

  return {
    /** Marks everything in the channel as read. */
    markRead: async (channelId: string) => {
      const channel = stores.channels.getState().channels[channelId];

      if (channel?.last_message_id && isUnread(channel)) {
        await acknowledge(channelId, channel.last_message_id);
      }
    },

    /** Makes this message and everything after it unread. */
    markUnread: async ({ channel_id: channelId, id }: Message) => {
      const userId = stores.currentUser.getState().user?.id;
      const messages = stores.messages.getState().histories[channelId]?.messages ?? [];
      const unread = messages.filter((message) => !isNewer(id, message.id) && message.author.id !== userId);

      // It's fine that there's no message with this id.
      const lastReadId = String(BigInt(id) - 1n);
      const mentionCount = unread.filter(isPing).length;

      dispatcher.dispatch('MESSAGE_ACK', {
        channel_id: channelId,
        message_id: lastReadId,
        manual: true,
        mention_count: mentionCount,
      });

      await rest.post(`/channels/${channelId}/messages/${lastReadId}/ack`, {
        body: { token: null, manual: true, mention_count: mentionCount },
      });
    },

    /** Call it for every change of the input. */
    startTyping: async (channelId: string) => {
      if (Date.now() - (lastTyping.get(channelId) ?? 0) < TYPING_INTERVAL) {
        return;
      }

      lastTyping.set(channelId, Date.now());

      await rest.post(`/channels/${channelId}/typing`).catch(() => undefined);
    },

    /** Call it when a message is sent, so typing the next one shows again. */
    stopTyping: (channelId: string) => lastTyping.delete(channelId),

    /** Leaves a group DM or hides a DM. The others in a group aren't told when it's silent. */
    close: (channelId: string, { isSilent = false } = {}) => {
      return rest.delete(`/channels/${channelId}`, { query: { silent: isSilent } });
    },
  };
};
