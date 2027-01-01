import { ChannelType } from 'discord-api-types/v10';
import type { StoreApi } from 'zustand/vanilla';
import { ME, PRIVATE_CHANNEL_TYPES } from '@core/constants';
import { getDisplayName, isEqual } from '@core/lib';
import type { Channel } from '@core/types';
import { getCallParticipants, getFocusedId, type CallParticipant } from '@core/voice/callParticipants';
import type { ActivityInstancesState } from './activityInstances';
import type { CallsState } from './calls';
import type { CallViewsState } from './callViews';
import type { ChannelsState } from './channels';
import { createDerivedStore } from './createDerivedStore';
import type { OwnVoiceState } from './ownVoice';
import type { StreamsState } from './streams';
import type { UsersState } from './users';
import type { ViewsState } from './views';
import type { VoiceParticipantsState } from './voiceParticipants';

export interface CallScreen {
  /** In the order they're shown. */
  participants: CallParticipant[];

  /** The id of the one that's larger than the others, or null. */
  focusedId: string | null;
}

export interface CallParticipantsState {
  /** By channel id, for the user's own call and the channels that are open. Empty calls aren't in here. */
  calls: Record<string, CallScreen>;
}

interface UsedStores {
  channels: StoreApi<ChannelsState>;
  users: StoreApi<UsersState>;
  ownVoice: StoreApi<OwnVoiceState>;
  views: StoreApi<ViewsState>;
  calls: StoreApi<CallsState>;
  streams: StoreApi<StreamsState>;
  callViews: StoreApi<CallViewsState>;
  activityInstances: StoreApi<ActivityInstancesState>;
  voiceParticipants: StoreApi<VoiceParticipantsState>;
}

/** Keeps the old objects, so only the tiles that changed are drawn again. */
const keepSame = (previous: CallScreen | undefined, next: CallScreen): CallScreen => {
  if (!previous) {
    return next;
  }

  const old = new Map(previous.participants.map((participant) => [participant.id, participant]));

  const participants = next.participants.map((participant) => {
    const known = old.get(participant.id);

    return known && isEqual(known, participant) ? known : participant;
  });

  const isSame =
    participants.length === previous.participants.length &&
    participants.every((participant, index) => participant === previous.participants[index]);

  return isSame && previous.focusedId === next.focusedId ? previous : { participants, focusedId: next.focusedId };
};

const getScreen = (stores: UsedStores, channel: Channel): CallScreen => {
  const { id, guild_id: guildId = null } = channel;
  const { userId: ownUserId } = stores.ownVoice.getState();
  const { users } = stores.users.getState();
  const { chosen, hiddenOwnStreams } = stores.callViews.getState();
  const call = stores.calls.getState().calls[id];

  const participants = getCallParticipants({
    guildId,
    channelId: id,
    ownUserId,
    people: stores.voiceParticipants.getState().participants[guildId ?? ME]?.[id] ?? [],

    ringing: (call?.ringing ?? []).map((userId) => ({
      user: users[userId],
      member: undefined,
      name: getDisplayName(users[userId]),
    })),

    activities: stores.activityInstances.getState().activityInstances[id] ?? [],
    openStreamKeys: Object.keys(stores.streams.getState().streams),
    isOwnStreamHidden: hiddenOwnStreams.has(id),
  });

  return {
    participants,
    focusedId: getFocusedId(participants, chosen[id], { isDirect: channel.type === ChannelType.DM, ownUserId }),
  };
};

const isCallChannel = (channel: Channel | undefined): channel is Channel => {
  return (
    channel !== undefined &&
    (PRIVATE_CHANNEL_TYPES.has(channel.type) ||
      channel.type === ChannelType.GuildVoice ||
      channel.type === ChannelType.GuildStageVoice)
  );
};

/** Everything that a call screen shows as a tile. Who speaks is in `speaking`, and the videos are in `callVideos`. */
export const createCallParticipantsStore = (stores: UsedStores): StoreApi<CallParticipantsState> => {
  const sources = [
    stores.channels,
    stores.users,
    stores.ownVoice,
    stores.views,
    stores.calls,
    stores.streams,
    stores.callViews,
    stores.activityInstances,
    stores.voiceParticipants,
  ];

  return createDerivedStore<CallParticipantsState>(sources, { calls: {} }, (previous) => {
    const { channelId } = stores.ownVoice.getState();
    const { channels } = stores.channels.getState();
    const { openIds } = stores.views.getState();
    const { shownIds } = stores.callViews.getState();
    const ids = new Set([...openIds, ...shownIds, ...(channelId === null ? [] : [channelId])]);

    const screens = [...ids]
      .map((id) => channels[id])
      .filter(isCallChannel)
      .map((channel) => [channel.id, keepSame(previous.calls[channel.id], getScreen(stores, channel))] as const)
      .filter(([, { participants }]) => participants.length > 0);

    const isSame =
      screens.length === Object.keys(previous.calls).length &&
      screens.every(([id, screen]) => previous.calls[id] === screen);

    return isSame ? previous : { calls: Object.fromEntries(screens) };
  });
};
