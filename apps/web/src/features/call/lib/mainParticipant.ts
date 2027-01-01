import { getStreamKey } from '@discord/core';
import { client } from '@/shared/lib/client';
import type { TileParticipant } from './types';

/** Of the people with a camera, whoever began to speak last. Without anyone, it stays at the one from before. */
const getSpeakerId = (users: TileParticipant[], previousId: string | undefined) => {
  const { voice } = client.stores.speaking.getState();
  const speaking = users.filter(({ userId }) => voice[userId]);
  const last = speaking.sort((a, b) => voice[b.userId].since - voice[a.userId].since)[0];

  return last?.id ?? (users.some(({ id }) => id === previousId) ? previousId : users[0]?.id);
};

/** Who's shown when there's only room for one: who the user chose, else a screen, else who speaks. */
export const getMainParticipant = (channelId: string, previousId: string | undefined): TileParticipant | undefined => {
  const { callParticipants, callVideos, ownVoice, streams } = client.stores;
  const { participants = [], focusedId = null } = callParticipants.getState().calls[channelId] ?? {};
  const { disabledUserIds } = callVideos.getState();
  const ownId = ownVoice.getState().userId;
  const people = participants.filter((participant) => participant.kind !== 'activity');
  const find = (id: string | undefined | null) => people.find((participant) => participant.id === id);
  const chosen = find(focusedId);

  if (chosen && (chosen.kind === 'stream' || chosen.hasVideo)) {
    return chosen;
  }

  const lastStream = Object.values(streams.getState().streams)
    .filter((stream) => stream.channelId === channelId)
    .at(-1);

  const users = people.filter(
    ({ kind, hasVideo, userId }) => kind === 'user' && hasVideo && userId !== ownId && !disabledUserIds.has(userId),
  );

  return (lastStream && find(getStreamKey(lastStream))) ?? find(getSpeakerId(users, previousId)) ?? find(ownId);
};
