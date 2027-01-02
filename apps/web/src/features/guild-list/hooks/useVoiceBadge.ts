import { isBlockedOrIgnored, isChannelMuted, isEventActive, isMuted, ChannelType, Permissions } from '@discord/core';
import { lists } from '@discord/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import type { CallBadgeKind, CallBadgeState } from '@/features/guild-list/lib/callBadge';

/** The badge shows the first of them that goes on. */
const KINDS: CallBadgeKind[] = ['event', 'stage', 'stream', 'video', 'voice'];

const { channels, guilds, guildSettings, ownVoice, relationships, scheduledEvents, stageInstances, voiceStates } =
  client.stores;

const getChannel = (id: string | null | undefined) => channels.getState().channels[id ?? ''];
const getStage = (channelId: string) => stageInstances.getState().stageInstances[channelId];
const isStage = (channelId: string) => getChannel(channelId)?.type === ChannelType.GuildStageVoice;
const canView = (channelId: string) => Boolean(client.permissions.getChannel(channelId) & Permissions.ViewChannel);

const getActiveEvent = (guildId: string) => {
  return Object.values(scheduledEvents.getState().scheduledEvents).find((event) => {
    return event.guild_id === guildId && isEventActive(event);
  });
};

/** What goes on in the channel that the user is in. */
const getOwnKinds = (guildId: string, channelId: string): CallBadgeKind[] => {
  const states = Object.values(voiceStates.getState().voiceStates[guildId] ?? {});
  const { userId } = ownVoice.getState();

  return [
    ...(getActiveEvent(guildId)?.channel_id === channelId ? (['event'] as const) : []),
    ...(getStage(channelId) ? (['stage'] as const) : []),
    ...(states.some((state) => state.user_id === userId && state.self_stream) ? (['stream'] as const) : []),
    ...(states.some((state) => state.channel_id === channelId && state.self_video) ? (['video'] as const) : []),
    'voice',
  ];
};

/** What others do in the channels that the user may see and didn't mute. */
const getOtherKinds = (guildId: string): CallBadgeKind[] => {
  const settings = guildSettings.getState().settings[guildId];

  if (isMuted(settings)) {
    return [];
  }

  const afkId = guilds.getState().guilds[guildId]?.afk_channel_id;
  const kinds = new Set<CallBadgeKind>();
  const isShown = new Map<string, boolean>();

  const checkChannel = (id: string) => {
    const channel = getChannel(id);

    return channel !== undefined && id !== afkId && canView(id) && !isChannelMuted(channel, settings);
  };

  for (const state of Object.values(voiceStates.getState().voiceStates[guildId] ?? {})) {
    const channelId = state.channel_id;

    if (!isShown.has(channelId)) {
      isShown.set(channelId, checkChannel(channelId));
    }

    if (!isShown.get(channelId) || isBlockedOrIgnored(relationships.getState(), state.user_id)) {
      continue;
    }

    // People in a stage only count once it's live.
    if (!isStage(channelId)) {
      kinds.add('voice');

      if (state.self_video) {
        kinds.add('video');
      }
    }

    if (state.self_stream) {
      kinds.add('stream');
    }
  }

  const stages = Object.values(stageInstances.getState().stageInstances);

  if (stages.some((stage) => stage.guild_id === guildId && canView(stage.channel_id))) {
    kinds.add('stage');
  }

  if (getActiveEvent(guildId)) {
    kinds.add('event');
  }

  return [...kinds];
};

/** As text, so that it stays the same while nothing changes: whether this device is there, and what goes on. */
const describe = (guildIds: string[]) => {
  const own = ownVoice.getState();
  const isJoined = own.guildId !== null && own.channelId !== null && guildIds.includes(own.guildId);

  const kinds = guildIds.flatMap((guildId) => {
    return guildId === own.guildId && own.channelId !== null
      ? getOwnKinds(guildId, own.channelId)
      : getOtherKinds(guildId);
  });

  const shown = KINDS.filter((candidate) => kinds.includes(candidate));

  return shown.length > 0 ? [isJoined ? 'joined' : 'others', ...shown].join(' ') : '';
};

interface VoiceBadgeState extends CallBadgeState {
  /** Everything that goes on, also what the badge has no room for. */
  kinds: CallBadgeKind[];
}

/** Who talks in a server, or in those of a folder. Null when nobody does. */
export const useVoiceBadge = (guildIds: string[]): VoiceBadgeState | null => {
  const isShown = lists.use('callIcons');
  const read = () => (isShown ? describe(guildIds) : '');

  useClientStore('ownVoice', read);
  useClientStore('guildSettings', read);
  useClientStore('stageInstances', read);
  useClientStore('scheduledEvents', read);
  useClientStore('relationships', read);

  const text = useClientStore('voiceStates', read);

  if (text === '') {
    return null;
  }

  const [place, ...kinds] = text.split(' ') as ['joined' | 'others', CallBadgeKind, ...CallBadgeKind[]];

  return { kind: kinds[0], kinds, isJoined: place === 'joined' };
};
