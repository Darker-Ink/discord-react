import { Opcode } from '@core/gateway';
import type { ActionContext } from './context';

/** The first and last row. */
export type RowRange = [first: number, last: number];

/** What the gateway only sends for servers that ask for it. */
export const createSubscriptionActions = ({ gateway, dispatcher }: ActionContext) => {
  /** The open server, and the part of its member list that's shown. */
  let current: { guildId: string; channelId?: string; ranges: RowRange[] } | null = null;

  let hideTimer: ReturnType<typeof setTimeout> | undefined;

  const send = (guildId: string, subscription: object) => {
    gateway.send(Opcode.GuildSubscriptionsBulk, { subscriptions: { [guildId]: subscription } });
  };

  const sendFeatures = (guildId: string) => send(guildId, { typing: true, threads: true, activities: true });

  const sendRanges = (guildId: string, channelId: string, ranges: RowRange[]) => {
    send(guildId, { channels: { [channelId]: ranges } });
  };

  // A new session doesn't know what was asked for.
  dispatcher.subscribe('READY', () => {
    if (!current) {
      return;
    }

    sendFeatures(current.guildId);

    if (current.channelId) {
      sendRanges(current.guildId, current.channelId, current.ranges);
    }
  });

  dispatcher.subscribe('LOGOUT', () => {
    current = null;
  });

  const openGuild = (guildId: string) => {
    if (current?.guildId !== guildId) {
      current = { guildId, ranges: [] };
      sendFeatures(guildId);
    }
  };

  return {
    /** Big servers only send typing and all messages while they're open. */
    openGuild,

    /** Loads rows of the channel's member list and keeps them up to date. They replace the ones from before. */
    showMembers: (guildId: string, channelId: string, ranges: RowRange[]) => {
      clearTimeout(hideTimer);
      openGuild(guildId);
      current = { guildId, channelId, ranges };
      sendRanges(guildId, channelId, ranges);
    },

    /** Waits a moment, because another channel's list often takes its place. */
    hideMembers: (guildId: string) => {
      clearTimeout(hideTimer);

      hideTimer = setTimeout(() => {
        if (current?.guildId === guildId) {
          current = { guildId, ranges: [] };
          send(guildId, { channels: {} });
        }
      });
    },
  };
};
