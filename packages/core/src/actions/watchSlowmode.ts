import { MessageFlags, SECOND } from '@core/constants';
import { getSnowflakeTime } from '@core/lib';
import { isSlowmodeActive } from '@core/stores';
import type { Channel, SlowmodeKind } from '@core/types';
import type { ActionContext } from './context';

/** Discord's clock isn't exactly ours. */
const MARGIN = 100;

/** Counts from what the user sent last, on any device. */
export const watchSlowmode = ({ dispatcher, stores, permissions }: ActionContext) => {
  const start = (channel: Channel | undefined, kind: SlowmodeKind, id: string) => {
    if (channel && isSlowmodeActive(channel, permissions.getChannel(channel.id))) {
      const until = getSnowflakeTime(id) + (channel.rate_limit_per_user ?? 0) * SECOND + MARGIN;

      dispatcher.dispatch('SLOWMODE_CHANGE', { channelId: channel.id, kind, until });
    }
  };

  const isMe = (userId: string | undefined) => userId === stores.currentUser.getState().user?.id;

  dispatcher.subscribe('MESSAGE_CREATE', ({ id, channel_id: channelId, author, flags = 0, webhook_id: webhookId }) => {
    if (isMe(author.id) && !webhookId && !(flags & MessageFlags.Ephemeral)) {
      start(stores.channels.getState().channels[channelId], 'message', id);
    }
  });

  dispatcher.subscribe('THREAD_CREATE', ({ id, parent_id: parentId, owner_id: ownerId, newly_created: isNew }) => {
    if (isNew && isMe(ownerId)) {
      start(stores.channels.getState().channels[parentId ?? ''], 'thread', id);
    }
  });
};
