import type { ActivityInstance } from '@core/types';
import type { VoiceParticipant } from './participants';
import { getStreamKey } from './streamKey';

/** Someone in a call, or who's being called. */
export interface CallUser {
  kind: 'user';

  /** The user's id. */
  id: string;

  userId: string;
  name: string;
  hasVideo: boolean;
  isStreaming: boolean;

  /** They didn't answer yet. */
  isRinging: boolean;

  /** Null while it rings. */
  participant: VoiceParticipant | null;
}

/** Someone's shared screen. */
export interface CallStream {
  kind: 'stream';

  /** The stream key. */
  id: string;

  userId: string;
  name: string;
  hasVideo: boolean;

  /** The user shares or watches it. Otherwise there's only a preview. */
  isOpen: boolean;

  /** It's the user's own, and they don't want to see it. */
  isHidden: boolean;
}

/** An app that people in the call use together. */
export interface CallActivity {
  kind: 'activity';

  /** The id of the instance. */
  id: string;

  instance: ActivityInstance;
}

/** One tile of a call. */
export type CallParticipant = CallUser | CallStream | CallActivity;

interface CallSources {
  guildId: string | null;
  channelId: string;
  ownUserId: string | null;
  people: VoiceParticipant[];
  ringing: Omit<VoiceParticipant, 'state'>[];
  activities: ActivityInstance[];

  /** The ones that the user shares or watches. */
  openStreamKeys: string[];

  isOwnStreamHidden: boolean;
}

/** Apps, then screens of people with a camera, other screens and cameras, people who share a screen, everyone else. */
const getRank = (participant: CallParticipant) => {
  switch (participant.kind) {
    case 'activity':
      return 1;

    case 'stream':
      return participant.hasVideo ? 2 : 3;

    case 'user':
      return participant.hasVideo ? 3 : participant.isStreaming ? 4 : 5;
  }
};

const compare = (a: CallParticipant, b: CallParticipant) => {
  const ranks = getRank(a) - getRank(b);

  if (ranks !== 0 || a.kind === 'activity' || b.kind === 'activity') {
    return ranks;
  }

  const [nameA, nameB] = [a.name.toLowerCase(), b.name.toLowerCase()];

  return nameA === nameB ? (a.userId < b.userId ? -1 : 1) : nameA < nameB ? -1 : 1;
};

/** What a call screen shows, in its order. */
export const getCallParticipants = (sources: CallSources): CallParticipant[] => {
  const { guildId, channelId, ownUserId, people, ringing, activities, openStreamKeys, isOwnStreamHidden } = sources;

  const users = people.map((participant): CallUser => {
    const { user_id: userId, self_video: hasVideo, self_stream: isStreaming = false } = participant.state;

    return {
      kind: 'user',
      id: userId,
      userId,
      name: participant.name,
      hasVideo,
      isStreaming,
      isRinging: false,
      participant,
    };
  });

  const streams = users.flatMap(({ userId, name, hasVideo, isStreaming }): CallStream[] => {
    const id = getStreamKey({ guildId, channelId, ownerId: userId });
    const isOpen = openStreamKeys.includes(id);
    const isHidden = userId === ownUserId && isOwnStreamHidden;

    // One that ended stays while the user looks at it.
    return isStreaming || isOpen ? [{ kind: 'stream', id, userId, name, hasVideo, isOpen, isHidden }] : [];
  });

  const called = ringing.flatMap(({ user, name }): CallUser[] => {
    return user && !users.some(({ userId }) => userId === user.id)
      ? [
          {
            kind: 'user',
            id: user.id,
            userId: user.id,
            name,
            hasVideo: false,
            isStreaming: false,
            isRinging: true,
            participant: null,
          },
        ]
      : [];
  });

  const apps = activities.map((instance): CallActivity => ({
    kind: 'activity',
    id: instance.composite_instance_id,
    instance,
  }));

  return [...apps, ...[...streams, ...users, ...called].sort(compare)];
};

/** The one to show large when the user didn't choose: what they watch, or someone else. */
const getUsualFocus = (participants: CallParticipant[], ownUserId: string | null) => {
  const stream = participants.find((participant) => participant.kind === 'stream' && participant.isOpen);
  const users = participants.filter((participant) => participant.kind === 'user');
  const withVideo = users.filter(({ hasVideo }) => hasVideo);

  if (stream) {
    return stream.id;
  }

  if (participants.length === 1) {
    return ownUserId;
  }

  if (withVideo.length === 1) {
    return withVideo[0].id;
  }

  return users.find(({ id, isRinging }) => id !== ownUserId && !isRinging)?.id ?? ownUserId;
};

/**
 * The id of the participant that's larger than the others. Null for none. `chosen` is what the user picked, and undefined
 * when they didn't. Only calls with one other person choose by themselves.
 */
export const getFocusedId = (
  participants: CallParticipant[],
  chosen: string | null | undefined,
  { isDirect, ownUserId }: { isDirect: boolean; ownUserId: string | null },
): string | null => {
  if (chosen === undefined) {
    return isDirect && participants.length > 0 ? getUsualFocus(participants, ownUserId) : null;
  }

  const focused = participants.find(({ id }) => id === chosen);

  return !focused || (focused.kind === 'stream' && !focused.isOpen) ? null : focused.id;
};
