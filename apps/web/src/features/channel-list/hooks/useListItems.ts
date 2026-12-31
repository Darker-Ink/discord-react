import {
  getChannelUnread,
  getOverride,
  hasNewMessages,
  isMuted,
  isThread,
  isVocal,
  type Channel,
  type Guild,
  type ReadState,
} from '@discord-react/core';
import { useMemo } from 'react';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { useShortcuts } from '@/features/channel-list/hooks/useShortcuts';
import { useVoiceStates } from '@/features/channel-list/hooks/useVoiceStates';
import { createListItems, type RowUnread } from '@/features/channel-list/lib/listItems';

/** The open thread comes first when the user isn't in it, then the ones that were joined last. */
const getJoinTime = ({ member }: Channel) => (member ? Date.parse(member.join_timestamp) : Infinity);

const compareJoins = (a: Channel, b: Channel) => {
  const [first, second] = [getJoinTime(b), getJoinTime(a)];

  return first === second ? 0 : first - second;
};

/** Active threads that the user joined and the one that's open. */
const useThreads = (guildId: string, selectedId: string | null) => {
  return useClientStore('channels', ({ channels }) => {
    return Object.values(channels).filter((channel) => {
      const isFollowed = channel.member && !channel.thread_metadata?.archived;

      return channel.guild_id === guildId && isThread(channel) && (isFollowed || channel.id === selectedId);
    });
  });
};

const hasUnseenText = (channel: Channel, readState: ReadState | undefined, guild: Guild) => {
  return !isVocal(channel) && hasNewMessages(channel, readState, guild);
};

const useUnreads = (guildId: string, channels: Channel[]) => {
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);

  const readStates = useClientStore('readStates', (state) => channels.map(({ id }) => state.readStates[id]));

  return useMemo(() => {
    if (!guild) {
      return new Map();
    }

    return new Map(
      channels.map((channel, index) => {
        const unread = getChannelUnread(channel, readStates[index], settings, guild);

        const row: RowUnread = {
          ...unread,

          // Channels of a muted category and threads of a muted channel don't look muted.
          isMuted: isMuted(isThread(channel) ? channel.member : getOverride(settings, channel.id)),
          hasQuietUnread: !unread.isUnread && !unread.isMuted && hasUnseenText(channel, readStates[index], guild),
        };

        return [channel.id, row];
      }),
    );
  }, [guild, settings, channels, readStates]);
};

export const useListItems = (guildId: string, selectedId: string | null) => {
  const groups = useChannelGroups(guildId);
  const threads = useThreads(guildId, selectedId);
  const settings = useGuildSettings(guildId);
  const shortcuts = useShortcuts(guildId, groups);
  const voiceStates = useVoiceStates(guildId);

  const channels = useMemo(() => {
    return [
      ...groups.flatMap((group) => (group.category ? [group.category, ...group.channels] : group.channels)),
      ...threads,
    ];
  }, [groups, threads]);

  const unreads = useUnreads(guildId, channels);

  return useMemo(() => {
    const byParent = Map.groupBy(threads.toSorted(compareJoins), ({ parent_id: parentId }) => parentId);

    return createListItems({ shortcuts, groups, threads: byParent, voiceStates, unreads, settings, selectedId });
  }, [shortcuts, groups, threads, voiceStates, unreads, settings, selectedId]);
};
