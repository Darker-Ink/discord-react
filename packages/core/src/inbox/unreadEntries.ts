import { DAY, DIRECT_MESSAGES, NotificationLevel, Permissions, ReadStateType } from '@core/constants';
import type { ActionContext } from '@core/actions/context';
import { getEntryGuildIds } from '@core/guildList';
import {
  compareSnowflakes,
  getSnowflakeAt,
  getSnowflakeTime,
  isForum,
  isNewer,
  isPrivateChannel,
  isThread,
  sortChannels,
} from '@core/lib';
import type { Channel, UnreadEntry } from '@core/types';
import {
  getNotificationLevel,
  getThreadNotificationLevel,
  isChannelMuted,
  isFavorited,
  isMuted,
  isNsfwChannel,
  isUnreadOnEveryMessage,
} from '@core/unreads';

/** The list is for catching up, so what's older goes to its end. */
const OLD_AFTER = 2 * DAY;
const VERY_OLD_AFTER = 10 * DAY;

/** In the settings, the events of a server are a channel with this id. */
export const EVENTS_SETTINGS_ID = '1539033557786173450';

/** In the settings, DMs are in a server of their own. */
export const DIRECT_SETTINGS_ID = '0';

/** The order of the list, first one first. */
export const UnreadRank = {
  Pinned: 0,
  Direct: 1,
  Mention: 2,
  QuietMention: 3,
  AllMessages: 4,
  Other: 5,
  Old: 6,
  Silent: 7,
  VeryOld: 8,
} as const;

/** Lists what the user didn't read yet. */
export const createUnreadEntryReader = ({ stores, unreads, permissions }: Omit<ActionContext, 'rest'>) => {
  const getChannel = (id: string | null | undefined) => stores.channels.getState().channels[id ?? ''];
  const getGuild = (id: string) => stores.guilds.getState().guilds[id];
  const getGuildSettings = (id: string | null) => stores.guildSettings.getState().settings[id ?? DIRECT_MESSAGES];

  const isCollapsed = (guildId: string | null, id: string) => {
    const guilds = stores.userSettings.getState().settings?.guilds?.guilds;

    return guilds?.[guildId ?? DIRECT_SETTINGS_ID]?.channels[id]?.collapsedInInbox ?? false;
  };

  const getLevel = (channel: Channel, guildId: string) => {
    const getChannelLevel = (it: Channel) => getNotificationLevel(it, getGuildSettings(guildId), getGuild(guildId));

    if (!isThread(channel)) {
      return getChannelLevel(channel);
    }

    return getThreadNotificationLevel(channel) ?? getChannelLevel(getChannel(channel.parent_id) ?? channel);
  };

  const getRank = (
    channel: Channel,
    { latestId, mentionCount, isLowImportance }: Pick<UnreadEntry, 'latestId' | 'mentionCount' | 'isLowImportance'>,
  ): number => {
    const guildId = channel.guild_id ?? null;
    const age = Date.now() - getSnowflakeTime(latestId);

    if (isFavorited(channel.id, getGuildSettings(guildId))) {
      return UnreadRank.Pinned;
    }

    if (guildId === null) {
      return UnreadRank.Direct;
    }

    if (mentionCount > 0) {
      return isLowImportance ? UnreadRank.QuietMention : UnreadRank.Mention;
    }

    if (age > OLD_AFTER) {
      return age > VERY_OLD_AFTER ? UnreadRank.VeryOld : UnreadRank.Old;
    }

    switch (getLevel(channel, guildId)) {
      case NotificationLevel.AllMessages:
        return UnreadRank.AllMessages;

      case NotificationLevel.Nothing:
        return UnreadRank.Silent;

      default:
        return UnreadRank.Other;
    }
  };

  const getType = (channel: Channel): UnreadEntry['type'] => {
    if (isNsfwChannel(channel, getChannel(channel.parent_id), getGuild(channel.guild_id ?? ''))) {
      return 'restricted';
    }

    return isForum(channel) ? 'posts' : 'messages';
  };

  const toEntry = (
    entry: Pick<UnreadEntry, 'id' | 'guildId' | 'type' | 'rank' | 'lastReadId' | 'latestId' | 'mentionCount'> &
      Partial<UnreadEntry>,
  ): UnreadEntry => ({
    position: 0,
    isLowImportance: false,
    messages: [],
    isShown: false,
    isLoaded: false,
    hasFailed: false,
    isCollapsed: isCollapsed(entry.guildId, entry.type === 'events' ? EVENTS_SETTINGS_ID : entry.id),
    isRead: false,
    ...entry,
  });

  /** The user doesn't want to see it, muted it or picked something quieter for it. */
  const isHidden = (channel: Channel, mentionCount: number) => {
    const settings = getGuildSettings(channel.guild_id ?? null);

    if (isPrivateChannel(channel)) {
      return isChannelMuted(channel, settings);
    }

    if (isThread(channel)) {
      return !channel.member || isMuted(channel.member);
    }

    const { accountFlags } = stores.guildSettings.getState();
    const isLoud = isUnreadOnEveryMessage(channel, settings, getGuild(channel.guild_id!), accountFlags);

    return isMuted(settings) || isChannelMuted(channel, settings) || (mentionCount === 0 && !isLoud);
  };

  const readChannel = (channel: Channel): UnreadEntry[] => {
    const readState = stores.readStates.getState().readStates.get(channel.id);
    const { mentionCount, isUnread, isLowImportance } = unreads.getUnread(channel, readState);
    const isWanted = mentionCount > 0 || (isUnread && !isPrivateChannel(channel));

    if (!readState?.latestId || !isWanted || isHidden(channel, mentionCount)) {
      return [];
    }

    const { latestId } = readState;
    const lastReadId = unreads.getLastReadId(channel, readState);

    if (!isNewer(latestId, lastReadId)) {
      return [];
    }

    if (!isPrivateChannel(channel) && !permissions.canInChannel(channel.id, Permissions.ReadMessageHistory)) {
      return [];
    }

    return [
      toEntry({
        id: channel.id,
        guildId: channel.guild_id ?? null,
        type: getType(channel),
        rank: getRank(channel, { latestId, mentionCount, isLowImportance }),
        lastReadId,
        latestId,
        mentionCount,
        isLowImportance,
      }),
    ];
  };

  const readEvents = (guildId: string): UnreadEntry[] => {
    const events = stores.featureReadStates.getState().features[ReadStateType.GuildEvent]?.[guildId];

    if (!events?.latestId || !unreads.hasUnreadEvents(guildId, events)) {
      return [];
    }

    const joinedAt = getGuild(guildId)?.joined_at;
    const lastReadId = events.lastReadId ?? getSnowflakeAt(joinedAt ? Date.parse(joinedAt) : 0);
    const planned = Object.values(stores.scheduledEvents.getState().scheduledEvents);

    return [
      toEntry({
        id: guildId,
        guildId,
        type: 'events',
        rank: UnreadRank.Other,
        lastReadId,
        latestId: events.latestId,
        mentionCount: planned.filter((event) => event.guild_id === guildId && isNewer(event.id, lastReadId)).length,
      }),
    ];
  };

  const readGuild = (guildId: string) => {
    const channels = Object.values(stores.channels.getState().byGuild[guildId] ?? {});

    const threads = Map.groupBy(
      channels.filter(isThread).sort((a, b) => compareSnowflakes(a.id, b.id)),
      ({ parent_id: id }) => id,
    );

    const inOrder = sortChannels(channels).flatMap((channel) => [channel, ...(threads.get(channel.id) ?? [])]);

    return [...inOrder.flatMap(readChannel), ...readEvents(guildId)];
  };

  return {
    /** The most important first. */
    getEntries: (): UnreadEntry[] => {
      const direct = stores.privateChannels.getState().ids.flatMap((id) => getChannel(id) ?? []);
      const guildIds = stores.guildList.getState().entries.flatMap(getEntryGuildIds);

      return [...direct.flatMap(readChannel), ...guildIds.flatMap(readGuild)]
        .sort((a, b) => a.rank - b.rank)
        .map((entry, position) => ({ ...entry, position }));
    },

    /** Whether the user muted it or left it since the list was opened. */
    isGone: ({ id, type, mentionCount }: UnreadEntry) => {
      if (type === 'events') {
        const settings = getGuildSettings(id);

        return isMuted(settings) || Boolean(settings?.mute_scheduled_events);
      }

      const channel = getChannel(id);

      return !channel || isHidden(channel, mentionCount);
    },
  };
};
