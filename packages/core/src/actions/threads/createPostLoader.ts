import type { ActionContext } from '@core/actions/context';
import { ForumSortOrder, Routes } from '@core/constants';
import type { RawMember } from '@core/gateway/normalize';
import { isActiveThread, isForum } from '@core/lib';
import { sortPosts } from '@core/threads/sortPosts';
import type { Message } from '@core/types';

/** Discord's client asks for this many posts at once. */
const MAX_POSTS = 10;

/** A post that comes into view is loaded together with the ones below it. */
const LOADED_TOGETHER = 5;

interface PostData {
  owner?: RawMember | null;
  first_message?: Message | null;
  most_recent_message?: Message | null;
}

/**
 * Loads what posts look like in a list. However often it's called, there's one request at a time, with as many posts as
 * Discord's own client puts in it.
 */
export const createPostLoader = ({ rest, dispatcher, stores }: ActionContext) => {
  /** By forum. They stay here until the answer is there. */
  const wanted = new Map<string, Set<string>>();
  let isRunning = false;

  const getChannel = (channelId: string) => stores.channels.getState().channels[channelId];

  const getActiveIds = (forumId: string, sortOrder: ForumSortOrder) => {
    const shown = stores.forumPosts.getState().forums[forumId];

    if (shown) {
      return shown.ids[sortOrder];
    }

    const inGuild = Object.values(stores.channels.getState().byGuild[getChannel(forumId)?.guild_id ?? ''] ?? {});
    const posts = inGuild.filter((channel) => channel.parent_id === forumId && isActiveThread(channel));
    const { readStates } = stores.readStates.getState();

    return sortPosts(posts, sortOrder, ({ id }) => readStates.get(id)?.latestId ?? id).map(({ id }) => id);
  };

  const loadBatch = async (forumId: string, ids: string[]) => {
    const guildId = getChannel(forumId)?.guild_id;

    if (!guildId) {
      return;
    }

    const { threads } = await rest.post<{ threads: Record<string, PostData> }>(Routes.threads.postData(forumId), {
      body: { thread_ids: ids },
    });

    const posts = Object.entries(threads);

    dispatcher.dispatch('MEMBERS_LOADED', { guildId, members: posts.flatMap(([, { owner }]) => owner ?? []) });

    dispatcher.dispatch('MESSAGE_PREVIEWS_LOADED', {
      first: Object.fromEntries(posts.map(([id, post]) => [id, post.first_message ?? null])),

      latest: Object.fromEntries(
        posts.flatMap(([id, { most_recent_message: latest }]) => (latest === undefined ? [] : [[id, latest]])),
      ),
    });
  };

  const run = async () => {
    // The other posts that came into view at the same time are asked for before this.
    await new Promise((resolve) => setTimeout(resolve));

    for (let [next] = wanted; next; [next] = wanted) {
      const [forumId, waiting] = next;
      const ids = [...waiting].slice(0, MAX_POSTS);

      try {
        await loadBatch(forumId, ids);
      } catch {
        // They're asked for again when they come into view the next time.
      }

      ids.forEach((id) => waiting.delete(id));

      if (waiting.size === 0) {
        wanted.delete(forumId);
      }
    }

    isRunning = false;
  };

  const request = (forumId: string, postIds: string[]) => {
    const { first } = stores.messagePreviews.getState();
    const missing = postIds.filter((id) => !(id in first));

    if (missing.length === 0) {
      return;
    }

    const waiting = wanted.get(forumId) ?? new Set();

    missing.forEach((id) => waiting.add(id));
    wanted.set(forumId, waiting);

    if (!isRunning) {
      isRunning = true;
      void run();
    }
  };

  dispatcher.subscribe('CHANNEL_OPEN', ({ channelId }) => {
    const channel = getChannel(channelId);

    if (channel && isForum(channel)) {
      request(channelId, getActiveIds(channelId, ForumSortOrder.LatestActivity).slice(0, MAX_POSTS));
    }
  });

  dispatcher.subscribe('LOGOUT', () => wanted.clear());

  /**
   * Gets the first and newest message of posts that come into view, and who made them. Call it for each of them, or for
   * all at once. The ones that are loaded or on their way are skipped.
   */
  return (forumId: string, postIds: string[], sortOrder = ForumSortOrder.LatestActivity) => {
    const { first } = stores.messagePreviews.getState();
    const activeIds = getActiveIds(forumId, sortOrder);

    const posts = postIds
      .filter((id) => !(id in first))
      .map((id) => ({ id, index: activeIds.indexOf(id) }))
      .sort((a, b) => a.index - b.index);

    for (const { id, index } of posts) {
      if (wanted.get(forumId)?.has(id)) {
        continue;
      }

      request(forumId, index === -1 ? [id] : activeIds.slice(index, index + LOADED_TOGETHER));
    }
  };
};
