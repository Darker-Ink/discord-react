import type { ActionContext } from '@core/actions/context';
import { ReadStateFlags, Routes, SECOND } from '@core/constants';
import { getDaysSinceEpoch, getSnowflakeAt, isForum, isThread } from '@core/lib';
import { NO_READ_STATE } from '@core/stores/readStates';

/** Reading a few messages in a row is one request then. */
const SEND_DELAY = 3 * SECOND;

const RETRIES = 2;

export interface ReadOptions {
  /** Up to where. The newest message without it. */
  messageId?: string;

  /** The user asked for it. Discord is told right away, and the line for new messages goes away. */
  isExplicit?: boolean;

  /** Also when there's nothing new, for saving when the user was here. */
  isForced?: boolean;
}

/** Marks channels as read here, and tells Discord about it a bit later. */
export const createAcknowledger = ({ rest, dispatcher, stores, unreads }: ActionContext) => {
  /** Channel id to the newest message that Discord wasn't told about. */
  const pending = new Map<string, { messageId: string; timer: ReturnType<typeof setTimeout> }>();

  /** Open forums that were read since their posts were put in order. */
  const readForums = new Set<string>();

  /** Older servers only accept changes from clients that send back what they got last. */
  let token: string | null = null;

  const getReadState = (channelId: string) => {
    return stores.readStates.getState().readStates.get(channelId) ?? NO_READ_STATE;
  };

  const getChannel = (channelId: string | null | undefined) => stores.channels.getState().channels[channelId ?? ''];

  /** Undefined when Discord already has them. */
  const getFlags = (channelId: string) => {
    const channel = getChannel(channelId);
    const guildFlag = channel?.guild_id ? ReadStateFlags.IsGuildChannel : 0;
    const flags = channel && isThread(channel) ? ReadStateFlags.IsThread : guildFlag;

    return flags === getReadState(channelId).flags ? undefined : flags;
  };

  const send = async (channelId: string, messageId: string) => {
    const userId = stores.currentUser.getState().user?.id;

    const body = {
      token,
      last_viewed: getReadState(channelId).lastViewed ?? undefined,
      flags: getFlags(channelId),
    };

    // The next one that works covers it, so nobody has to know when it fails.
    const answer = await rest
      .post<{ token: string | null }>(Routes.readStates.message(channelId, messageId), {
        body,
        retries: RETRIES,
        waitsForRateLimits: true,
      })
      .catch(() => null);

    if (answer && stores.currentUser.getState().user?.id === userId) {
      ({ token } = answer);
    }
  };

  const cancel = (channelId: string) => {
    clearTimeout(pending.get(channelId)?.timer);
    pending.delete(channelId);
  };

  const schedule = (channelId: string, messageId: string, isImmediate: boolean) => {
    const known = pending.get(channelId);

    if (known && !isImmediate) {
      known.messageId = messageId;

      return;
    }

    cancel(channelId);

    const sendPending = () => {
      const latest = pending.get(channelId)?.messageId ?? messageId;

      pending.delete(channelId);
      void send(channelId, latest);
    };

    pending.set(channelId, { messageId, timer: setTimeout(sendPending, isImmediate ? 0 : SEND_DELAY) });
  };

  /** A forum is read when all of its posts are. */
  const readForumOf = (postId: string) => {
    const parent = getChannel(getChannel(postId)?.parent_id);

    if (!parent?.guild_id || !isForum(parent)) {
      return;
    }

    const { lastReadId } = getReadState(parent.id);
    const { byGuild, guildsWithAllThreads } = stores.channels.getState();
    const posts = Object.values(byGuild[parent.guild_id] ?? {}).filter(({ parent_id: id }) => id === parent.id);

    if (
      guildsWithAllThreads[parent.guild_id] &&
      !posts.some((post) => unreads.isNewPost(post, getReadState(post.id), lastReadId))
    ) {
      read(parent.id);
    }
  };

  const read = (channelId: string, { messageId, isExplicit = false, isForced = false }: ReadOptions = {}) => {
    const channel = getChannel(channelId);
    const readState = getReadState(channelId);
    const lastReadId = messageId ?? readState.latestId;

    const isNeeded = isForced || (channel !== undefined && unreads.needsRead(channel, readState));
    const hasMarker = isExplicit && readState.markerId !== null;

    if (!channel || !lastReadId || (!isNeeded && !hasMarker)) {
      return;
    }

    const isOpen = stores.views.getState().openIds.includes(channelId);

    dispatcher.dispatch('CHANNELS_READ', {
      reads: [
        {
          channelId,
          messageId: lastReadId,
          keepsMarker: !isExplicit,
          ...(isOpen && { lastViewed: getDaysSinceEpoch() }),
        },
      ],
    });

    if (!isNeeded) {
      return;
    }

    schedule(channelId, lastReadId, isExplicit || readState.mentionCount > 0);
    readForumOf(channelId);
  };

  /** Reading a forum covers the answers in its posts too, so it's up to now and not up to the newest post. */
  const readForum = (forumId: string) => {
    readForums.add(forumId);
    read(forumId, { messageId: getSnowflakeAt(Date.now()), isExplicit: true, isForced: true });
  };

  const readIfSeen = (channelId: string) => {
    const channel = getChannel(channelId);

    const history = stores.messages.getState().histories[channelId];

    if (!channel || !unreads.isBeingRead(channelId, history, getReadState(channelId))) {
      return;
    }

    if (isForum(channel)) {
      if (!readForums.has(channelId) || unreads.needsRead(channel, getReadState(channelId))) {
        readForum(channelId);
      }

      return;
    }

    // Opening a post is enough to have seen it, also when it's old.
    const parent = getChannel(channel.parent_id);
    const isFirstVisit = parent !== undefined && isForum(parent) && !getReadState(channelId).isSaved;

    read(channelId, { isForced: isFirstVisit });
  };

  const readOpen = () => stores.views.getState().openIds.forEach(readIfSeen);

  dispatcher.subscribe('CHANNEL_OPEN', ({ channelId }) => {
    const channel = getChannel(channelId);
    const readState = getReadState(channelId);

    readIfSeen(channelId);

    if (channel && isForum(channel)) {
      return;
    }

    const isNewDay = readState.lastViewed !== getDaysSinceEpoch();

    if (channel && isNewDay && unreads.canTrack(channel) && !unreads.hasNewMessages(channel, readState)) {
      read(channelId, { isForced: true });
    }
  });

  dispatcher.subscribe('CHANNEL_CLOSE', ({ channelId }) => void readForums.delete(channelId));

  dispatcher.subscribe('FORUM_REFRESH', ({ forumId }) => {
    readForums.delete(forumId);
    readIfSeen(forumId);
  });

  dispatcher.subscribe('WINDOW_FOCUS_CHANGE', readOpen);
  dispatcher.subscribe('CHANNEL_COVER_CHANGE', ({ channelId }) => readIfSeen(channelId));
  dispatcher.subscribe('MESSAGES_LOADED', ({ channelId }) => readIfSeen(channelId));
  dispatcher.subscribe('MESSAGES_SCROLL', ({ channelId }) => readIfSeen(channelId));
  dispatcher.subscribe('THREAD_LIST_SYNC', readOpen);
  dispatcher.subscribe('THREAD_CREATE', ({ parent_id: parentId }) => readIfSeen(parentId ?? ''));

  dispatcher.subscribe('MESSAGE_CREATE', ({ channel_id: channelId, id, author }) => {
    // Discord knows that the user read what they wrote.
    if (author.id === stores.currentUser.getState().user?.id) {
      cancel(channelId);

      return;
    }

    if (getReadState(channelId).lastReadId === id) {
      schedule(channelId, id, false);
    }

    const parent = getChannel(getChannel(channelId)?.parent_id);

    if (parent && isForum(parent) && unreads.isBeingRead(parent.id, undefined)) {
      readForum(parent.id);
    }
  });

  dispatcher.subscribe('MESSAGE_ACK', ({ channel_id: channelId, manual }) => {
    if (manual) {
      cancel(channelId);
    }
  });

  // What was read while the connection was gone isn't in what Discord sent.
  dispatcher.subscribe('READY', () => {
    const reads = Array.from(pending, ([channelId, { messageId }]) => ({ channelId, messageId, keepsMarker: true }));

    if (reads.length > 0) {
      dispatcher.dispatch('CHANNELS_READ', { reads });
    }

    readOpen();
  });

  dispatcher.subscribe('USER_UPDATE', () => {
    token = null;
  });

  dispatcher.subscribe('LOGOUT', () => {
    readForums.clear();
    [...pending.keys()].forEach(cancel);
    token = null;
  });

  return { read, cancel };
};

export type Acknowledger = ReturnType<typeof createAcknowledger>;
