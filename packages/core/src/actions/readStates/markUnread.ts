import type { ActionContext } from '@core/actions/context';
import type { ThreadActions } from '@core/actions/threads';
import { Routes } from '@core/constants';
import { getPreviousSnowflake, isLocalMessage, isNewer, isThread } from '@core/lib';
import type { Message } from '@core/types';
import type { Acknowledger } from './createAcknowledger';

export const createMarkUnread = (
  { rest, dispatcher, stores, mentions }: ActionContext,
  { cancel }: Acknowledger,
  threads: ThreadActions,
) => {
  const setLastRead = async (channelId: string, messageId: string, mentionCount: number) => {
    const channel = stores.channels.getState().channels[channelId];

    if (channel && isThread(channel)) {
      await threads.reopen(channelId);

      if (!channel.member) {
        await threads.join(channelId);
      }
    }

    cancel(channelId);

    dispatcher.dispatch('MESSAGE_ACK', {
      channel_id: channelId,
      message_id: messageId,
      manual: true,
      mention_count: mentionCount,
    });

    await rest.post(Routes.readStates.message(channelId, messageId), {
      body: { manual: true, mention_count: mentionCount },
      waitsForRateLimits: true,
    });
  };

  const markUnread = async ({ channel_id: channelId, id }: Message) => {
    const viewerId = stores.currentUser.getState().user?.id;
    const messages = stores.messages.getState().histories[channelId]?.messages ?? [];

    const unread = messages.filter(
      (message) => !isNewer(id, message.id) && !isLocalMessage(message) && message.author.id !== viewerId,
    );

    const previous = messages.findLast((message) => !isLocalMessage(message) && isNewer(id, message.id));

    const messageId = previous?.id ?? getPreviousSnowflake(id);
    const mentionCount = unread.filter((message) => mentions.getMentionKind(message) !== null).length;

    await setLastRead(channelId, messageId, mentionCount);
  };

  return {
    /** Makes this message and everything after it unread. It's only kept for threads that are open and joined. */
    markUnread,

    /** Makes everything after this message unread, when it's known how many of them mention the user. */
    markUnreadAfter: setLastRead,
  };
};
