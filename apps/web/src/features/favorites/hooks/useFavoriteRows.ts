import {
  getOverride,
  isActiveThread,
  isMuted,
  isPrivateChannel,
  isThread,
  isVocal,
  type Channel,
  type ChannelGroup,
  type VoiceState,
} from '@discord/core';
import { useMemo } from 'react';
import { getVoiceSubtitle } from '@/features/channel-list/lib/voiceSubtitle';
import { createListItems } from '@/features/channel-list/lib/createListItems';
import { useHiddenNames } from '@/features/channel-list/lib/hiddenNames';
import type { ListItem, RowUnread } from '@/features/channel-list/lib/listItems';
import { createFavoriteSettings, groupFavorites } from '@/features/favorites/lib/favoriteGroups';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFavoriteChannels } from '@/shared/hooks/useFavoriteChannels';
import { client } from '@/shared/lib/client';
import { DIRECT_MESSAGES } from '@/shared/lib/routes';

/** Discord sends every channel of a server, also the ones that the user can't see. */
const canSee = (channel: Channel) => isPrivateChannel(channel) || client.permissions.canView(channel);

/** The channels that are favorites, with the name and place that they have there. */
export const useFavoriteGroups = (): ChannelGroup[] => {
  const favorites = useFavoriteChannels();

  const channels = useClientStore('channels', ({ channels: all }) => {
    return favorites.flatMap(({ id }) => (all[id] && canSee(all[id]) ? [all[id]] : []));
  });

  return useMemo(() => groupFavorites(favorites, channels), [favorites, channels]);
};

/** The threads under favorite channels. The ones that are favorites themselves have a place of their own. */
const useThreads = (channels: Channel[], selectedId: string | null) => {
  const ids = useMemo(() => new Set(channels.map(({ id }) => id)), [channels]);

  const all = useClientStore('channels', ({ byGuild }) => {
    const guildIds = new Set(channels.flatMap(({ guild_id: guildId }) => guildId ?? []));

    return [...guildIds]
      .flatMap((guildId) => Object.values(byGuild[guildId] ?? {}))
      .filter((channel) => {
        return (
          isThread(channel) &&
          ids.has(channel.parent_id ?? '') &&
          !ids.has(channel.id) &&
          (isActiveThread(channel) || channel.id === selectedId)
        );
      });
  });

  const threads = useClientStore('readStates', () => {
    return all.filter((thread) => thread.id === selectedId || client.forums.isRelevantThread(thread));
  });

  return { all, threads };
};

const useUnreads = (channels: Channel[]) => {
  const inServers = useClientStore('guildUnreads', ({ unreads }) => {
    return channels.map(({ id, guild_id: guildId }) => unreads[guildId ?? '']?.channels[id]);
  });

  const mentionCounts = useClientStore('readStates', ({ readStates }) => {
    return channels.map(({ id }) => readStates.get(id)?.mentionCount ?? 0);
  });

  const areUnread = useClientStore('readStates', ({ readStates }) => {
    return channels.map(
      (channel) => isPrivateChannel(channel) && client.unreads.needsRead(channel, readStates.get(channel.id)),
    );
  });

  const settings = useClientStore('guildSettings', (state) => state.settings);

  return useMemo(() => {
    return new Map(
      channels.map((channel, index): [string, RowUnread] => {
        const unread = inServers[index];
        const isPrivate = isPrivateChannel(channel);

        const own = isThread(channel)
          ? channel.member
          : getOverride(settings[channel.guild_id ?? DIRECT_MESSAGES], channel.id);

        return [
          channel.id,
          {
            isUnread: isPrivate ? areUnread[index] : (unread?.isUnread ?? false),
            mentionCount: isPrivate ? mentionCounts[index] : (unread?.mentionCount ?? 0),
            isLowImportance: unread?.isLowImportance ?? false,
            isMuted: isMuted(own),
            hasQuietUnread:
              Boolean(unread?.hasNewMessages) && !unread?.isUnread && !client.unreads.isMutedAnywhere(channel),
          },
        ];
      }),
    );
  }, [channels, inServers, mentionCounts, areUnread, settings]);
};

const useVoice = (channels: Channel[]) => {
  const participants = useClientStore('voiceParticipants', ({ participants: byGuild }) => {
    return channels.map(({ id, guild_id: guildId }) => byGuild[guildId ?? '']?.[id]);
  });

  const info = useClientStore('voiceChannels', (state) => {
    return channels.map(({ id, guild_id: guildId }) => state.info[guildId ?? '']?.[id]);
  });

  const stages = useClientStore('stageInstances', ({ stageInstances }) => channels.map(({ id }) => stageInstances[id]));
  const events = useClientStore('scheduledEvents', ({ scheduledEvents }) => scheduledEvents);
  const connectedId = useClientStore('ownVoice', ({ channelId }) => channelId);

  return useMemo(() => {
    const voiceStates = new Map<string, VoiceState[]>();
    const subtitles: Parameters<typeof createListItems>[0]['subtitles'] = new Map();

    channels.forEach((channel, index) => {
      voiceStates.set(channel.id, participants[index]?.map(({ state }) => state) ?? []);

      const subtitle =
        isVocal(channel) &&
        getVoiceSubtitle(channel, {
          info: info[index],
          stage: stages[index],
          isConnected: channel.id === connectedId,
          events,
        });

      if (subtitle) {
        subtitles.set(channel.id, subtitle);
      }
    });

    return { voiceStates, subtitles, connectedId };
  }, [channels, participants, info, stages, events, connectedId]);
};

/** Unlike in servers, there's a line above every category. */
const addDividers = (items: ListItem[]) => {
  return items.flatMap((item, index): ListItem[] => {
    return item.type === 'category' && index > 0 ? [{ type: 'divider', id: `${item.id}-divider` }, item] : [item];
  });
};

const NO_SHORTCUTS: [] = [];

/** The rows of the Favorites page. */
export const useFavoriteRows = (groups: ChannelGroup[], selectedId: string | null) => {
  const favorites = useFavoriteChannels();
  const channels = useMemo(() => groups.flatMap((group) => group.channels), [groups]);
  const { all, threads } = useThreads(channels, selectedId);
  const listed = useMemo(() => [...channels, ...threads], [channels, threads]);
  const unreads = useUnreads(listed);
  const voice = useVoice(channels);
  const settings = useClientStore('guildSettings', (state) => state.settings);
  const hiddenNames = useHiddenNames();

  return useMemo(
    () =>
      addDividers(
        createListItems({
          ...voice,
          hasTasks: false,
          hasBoostGoal: false,
          hidesResources: false,
          shortcuts: NO_SHORTCUTS,
          groups,
          threads: Map.groupBy(threads, ({ parent_id: parentId }) => parentId),
          parentIds: new Set(all.filter(isActiveThread).map(({ parent_id: parentId }) => parentId)),
          unreads,
          settings: createFavoriteSettings(groups, favorites, settings),
          hidesMuted: false,
          selectedId,
          hiddenNames,
          isOptInActive: false,
          suggestedIds: [],
          isVoiceExpanded: true,
        }),
      ),
    [voice, groups, threads, all, unreads, favorites, settings, selectedId, hiddenNames],
  );
};
