import type { StoreApi } from 'zustand/vanilla';
import { DAY, DIRECT_MESSAGES, NotificationLevel, Permissions } from '@core/constants';
import { compareSnowflakes, getSnowflakeTime, isForum, isPrivateChannel } from '@core/lib';
import { getEntryGuildIds } from '@core/guildList';
import type { PermissionReader } from '@core/permissions';
import type { ChannelsState } from '@core/stores/channels';
import type { GuildListState } from '@core/stores/guildList';
import type { GuildsState } from '@core/stores/guilds';
import type { GuildSettingsState } from '@core/stores/guildSettings';
import type { GuildUnreadsState } from '@core/stores/guildUnreads';
import type { PrivateChannelsState } from '@core/stores/privateChannels';
import type { ReadStatesState } from '@core/stores/readStates';
import type { Channel, ChannelUnread } from '@core/types';
import { getNotificationLevel, isFavorited } from '@core/unreads';

/** The list is for catching up, so what's older goes to its end. */
const OLD_AFTER = 2 * DAY;
const VERY_OLD_AFTER = 10 * DAY;

interface UsedStores {
  channels: StoreApi<ChannelsState>;
  guilds: StoreApi<GuildsState>;
  guildList: StoreApi<GuildListState>;
  guildSettings: StoreApi<GuildSettingsState>;
  guildUnreads: StoreApi<GuildUnreadsState>;
  privateChannels: StoreApi<PrivateChannelsState>;
  readStates: StoreApi<ReadStatesState>;
}

/** The order of the list, first one first. */
const Rank = { Pinned: 0, Direct: 1, Mention: 2, QuietMention: 3, AllMessages: 4, Other: 5, Old: 6, VeryOld: 7 };

/** Makes the list of channels with new messages. */
export const createUnreadChannelReader = (
  { channels, guilds, guildList, guildSettings, guildUnreads, privateChannels, readStates }: UsedStores,
  permissions: PermissionReader,
) => {
  const getRank = (
    channel: Channel,
    { isLowImportance, mentionCount }: Pick<ChannelUnread, 'isLowImportance' | 'mentionCount'>,
  ) => {
    const guildId = channel.guild_id ?? DIRECT_MESSAGES;
    const settings = guildSettings.getState().settings[guildId];
    const latestId = readStates.getState().readStates.get(channel.id)?.latestId;
    const age = Date.now() - getSnowflakeTime(latestId ?? channel.id);

    if (isFavorited(channel.id, settings)) {
      return Rank.Pinned;
    }

    if (age > VERY_OLD_AFTER) {
      return Rank.VeryOld;
    }

    if (isPrivateChannel(channel)) {
      return Rank.Direct;
    }

    if (mentionCount > 0) {
      return isLowImportance ? Rank.QuietMention : Rank.Mention;
    }

    if (age > OLD_AFTER) {
      return Rank.Old;
    }

    return getNotificationLevel(channel, settings, guilds.getState().guilds[guildId]) === NotificationLevel.AllMessages
      ? Rank.AllMessages
      : Rank.Other;
  };

  /** Forums have no messages to show there, and the others need the permission to read old ones. */
  const canShow = (channel: Channel) => {
    return !isForum(channel) && permissions.canInChannel(channel.id, Permissions.ReadMessageHistory);
  };

  return {
    /** Ids of the channels with new messages, the most important first. */
    getUnreadChannelIds: (): string[] => {
      const all = channels.getState().channels;
      const { unreads } = guildUnreads.getState();

      const guildIds = guildList.getState().entries.flatMap(getEntryGuildIds);

      const inGuilds = Object.entries(unreads).flatMap(([guildId, { channels: unreadChannels }]) =>
        Object.entries(unreadChannels)
          .filter(([, { isUnreadInGuild, mentionCount }]) => isUnreadInGuild || mentionCount > 0)
          .map(([id, unread]) => ({ channel: all[id], unread, position: guildIds.indexOf(guildId) + 1 })),
      );

      const direct = privateChannels.getState().unreadIds.map((id) => ({
        channel: all[id],
        unread: { isLowImportance: false, mentionCount: readStates.getState().readStates.get(id)?.mentionCount ?? 0 },
        position: 0,
      }));

      const getLatestId = (id: string) => readStates.getState().readStates.get(id)?.latestId ?? id;

      return [...direct, ...inGuilds.filter(({ channel }) => channel && canShow(channel))]
        .map(({ channel, unread, position }) => ({ id: channel.id, rank: getRank(channel, unread), position }))
        .sort(
          (a, b) =>
            a.rank - b.rank || a.position - b.position || compareSnowflakes(getLatestId(b.id), getLatestId(a.id)),
        )
        .map(({ id }) => id);
    },
  };
};
