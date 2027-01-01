import { createRecentMap, isEqual, type RecentMap } from '@core/lib';
import type { RowRange } from '@core/memberLists';
import { createWatchers } from './createWatchers';

/** Discord keeps this many member lists of a server up to date, so going back to a channel shows it right away. */
const MAX_CHANNELS = 5;
const MAX_THREADS = 3;

/** The key of someone who wants every member's changes. */
const EVERY_MEMBER = '*';

/** What the gateway is told about a server. Parts that are left out stay as they were. */
export interface GuildSubscription {
  typing: boolean;
  activities: boolean;
  threads: boolean;

  /** People whose presence and member to keep up to date. */
  members: string[];

  /** Changes of every member, for the page with all of them. */
  member_updates: boolean;

  /** The rows of member lists by channel id. */
  channels: Record<string, RowRange[]>;

  thread_member_lists: string[];
}

export type GuildSubscriptions = Record<string, Partial<GuildSubscription>>;

interface GuildState {
  /** Typing and activities. */
  isActive: boolean;

  hasThreads: boolean;
  channels: RecentMap<RowRange[]>;
  threads: RecentMap<true>;
}

const createGuildState = (hasThreads = false): GuildState => ({
  isActive: false,
  hasThreads,
  channels: createRecentMap(MAX_CHANNELS),
  threads: createRecentMap(MAX_THREADS),
});

/** Keeps what the gateway should send for each server. Changes that are made together go out together. */
export const createGuildSubscriptions = (send: (subscriptions: GuildSubscriptions) => void) => {
  const guilds = new Map<string, GuildState>();
  let pending: GuildSubscriptions = {};
  let timer: ReturnType<typeof setTimeout> | undefined;

  const flush = () => {
    const subscriptions = pending;

    pending = {};
    send(subscriptions);
  };

  const enqueue = (guildId: string, changes: Partial<GuildSubscription>) => {
    pending[guildId] = { ...pending[guildId], ...changes };
    clearTimeout(timer);
    timer = setTimeout(flush);
  };

  const members = createWatchers((guildId, userIds) => enqueue(guildId, { members: userIds }));

  const memberUpdates = createWatchers((guildId, keys) => {
    enqueue(guildId, { member_updates: keys.length > 0 });
  });

  const getState = (guildId: string) => {
    const state = guilds.get(guildId) ?? createGuildState();

    guilds.set(guildId, state);

    return state;
  };

  const describe = (guildId: string): GuildSubscription => {
    const { isActive, hasThreads, channels, threads } = guilds.get(guildId) ?? createGuildState();

    return {
      typing: isActive,
      activities: isActive,
      threads: hasThreads,
      members: members.get(guildId),
      member_updates: memberUpdates.get(guildId).length > 0,
      channels: channels.toRecord(),
      thread_member_lists: threads.keys(),
    };
  };

  return {
    describe,

    /** Every server that something is asked for. */
    guildIds: () => [...new Set([...guilds.keys(), ...members.guildIds(), ...memberUpdates.guildIds()])],

    /** Typing, activities and threads. */
    addFeatures: (guildId: string) => {
      const state = getState(guildId);

      if (!state.isActive) {
        state.isActive = true;
        enqueue(guildId, { typing: true, activities: true });
      }

      if (!state.hasThreads) {
        state.hasThreads = true;
        enqueue(guildId, { threads: true });
      }
    },

    setRanges: (guildId: string, channelId: string, ranges: RowRange[]) => {
      const { channels } = getState(guildId);

      if (!isEqual(channels.get(channelId), ranges)) {
        channels.set(channelId, ranges);
        enqueue(guildId, { channels: channels.toRecord() });
      }
    },

    /** Sends the rows again, which makes the gateway answer with all of them. */
    repeatRanges: (guildId: string) => {
      const { channels } = getState(guildId);

      enqueue(guildId, { channels: channels.toRecord() });
    },

    addThreadList: (guildId: string, threadId: string) => {
      const { threads } = getState(guildId);

      if (!threads.get(threadId)) {
        threads.set(threadId, true);
        enqueue(guildId, { thread_member_lists: threads.keys() });
      }
    },

    removeThreadList: (guildId: string, threadId: string) => {
      const threads = guilds.get(guildId)?.threads;

      if (threads?.delete(threadId)) {
        enqueue(guildId, { thread_member_lists: threads.keys() });
      }
    },

    watchMembers: members.watch,
    watchMemberUpdates: (guildId: string) => memberUpdates.watch(guildId, [EVERY_MEMBER]),

    /** The gateway isn't told. What's being watched stays, because something on the screen still needs it. */
    forget: (guildId: string, { keepsThreads = false } = {}) => {
      delete pending[guildId];

      if (keepsThreads && guilds.get(guildId)?.hasThreads) {
        guilds.set(guildId, createGuildState(true));
      } else {
        guilds.delete(guildId);
      }
    },

    reset: () => {
      clearTimeout(timer);
      pending = {};
      guilds.clear();
      members.reset();
      memberUpdates.reset();
    },
  };
};
