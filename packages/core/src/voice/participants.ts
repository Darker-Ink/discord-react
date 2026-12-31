import { getDisplayName, isEqual } from '@core/lib';
import type { Member, User, VoiceState } from '@core/types';

/** Someone in a voice channel, with what's needed to show them. */
export interface VoiceParticipant {
  state: VoiceState;

  /** Missing until the client gets to know them. */
  user: User | undefined;

  member: Member | undefined;

  /** The nickname in the server, or else the name. */
  name: string;
}

export const createParticipant = (
  state: VoiceState,
  user: User | undefined,
  member: Member | undefined,
): VoiceParticipant => ({ state, user, member, name: getDisplayName(user, member) });

/** Whether nothing changed, so the old one can stay. */
export const isSameParticipant = (a: VoiceParticipant, b: VoiceParticipant) => {
  return a.state === b.state && a.user === b.user && isEqual(a.member, b.member);
};

const getSortKey = ({ state, name }: VoiceParticipant) => {
  return [state.self_stream ? 0 : 1, name.toLowerCase(), state.user_id].join('\0');
};

/** People who share their screen come first, then it's by name. */
export const sortParticipants = (participants: VoiceParticipant[]) => {
  return participants
    .map((participant) => ({ participant, key: getSortKey(participant) }))
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .map(({ participant }) => participant);
};
