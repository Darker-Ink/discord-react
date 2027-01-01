import { ChannelType, getStreamKey, ME } from '@discord/core';
import type { NotificationSound } from '@/features/notifications';
import { client } from '@/shared/lib/client';

/** Nobody wants to hear everyone who comes and goes in large channels. */
const MAX_PEOPLE = 25;

/** Who's in the user's voice channel or call, without the user. */
export const readPeople = () => {
  const { stores } = client;
  const { guildId, channelId, userId } = stores.ownVoice.getState();
  const channel = stores.channels.getState().channels[channelId ?? ''];
  const isAfk = guildId !== null && stores.guilds.getState().guilds[guildId]?.afk_channel_id === channelId;

  const people = Object.values(stores.voiceStates.getState().voiceStates[guildId ?? ME] ?? {}).filter(
    (person) => person.channel_id === channelId,
  );

  const streams = Object.values(stores.streams.getState().streams);
  const ownStream = streams.find(({ ownerId }) => ownerId === userId);
  const stream = streams.length === 1 ? streams[0] : ownStream;

  return {
    channelId,
    isQuiet: channelId === null || isAfk || channel?.type === ChannelType.GuildStageVoice,
    userId,
    count: people.filter((person) => person.user_id !== userId).length,
    streamerIds: people.filter((person) => person.self_stream).map((person) => person.user_id),
    watchedIds: streams.map(({ ownerId }) => ownerId),
    streamKey: stream && stream.state !== 'connecting' ? getStreamKey(stream) : null,
    viewerCount: stream?.viewerIds.filter((id) => id !== userId).length ?? 0,
  };
};

type People = ReturnType<typeof readPeople>;

export const getPeopleSound = (next: People, previous: People): NotificationSound | null => {
  if (next.channelId !== previous.channelId || next.isQuiet) {
    return null;
  }

  const hasSameStream = next.streamKey !== null && next.streamKey === previous.streamKey;
  const hasFewViewers = previous.viewerCount <= MAX_PEOPLE;
  const hasFewPeople = previous.count <= MAX_PEOPLE;

  if (next.streamerIds.some((id) => !previous.streamerIds.includes(id))) {
    return 'streamStart';
  }

  // Only the screens that the user saw.
  if (
    previous.streamerIds.some(
      (id) => !next.streamerIds.includes(id) && (id === next.userId || previous.watchedIds.includes(id)),
    )
  ) {
    return 'streamStop';
  }

  if (hasSameStream && hasFewViewers && next.viewerCount > previous.viewerCount) {
    return 'viewerJoin';
  }

  if (hasFewPeople && next.count !== previous.count) {
    return next.count > previous.count ? 'userJoin' : 'userLeave';
  }

  return hasSameStream && hasFewViewers && next.viewerCount < previous.viewerCount ? 'viewerLeave' : null;
};
