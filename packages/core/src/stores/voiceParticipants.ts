import type { StoreApi } from 'zustand/vanilla';
import type { Member, User } from '@core/types';
import { createParticipant, isSameParticipant, sortParticipants, type VoiceParticipant } from '@core/voice';
import { createDerivedStore } from './createDerivedStore';
import type { MembersState } from './members';
import type { UsersState } from './users';
import type { VoiceStatesByUser, VoiceStatesState } from './voiceStates';

/** By channel id. */
type ParticipantsByChannel = Record<string, VoiceParticipant[]>;

export interface VoiceParticipantsState {
  /** Server id, or `ME` for calls, then channel id. In the order they're shown. Empty channels aren't in here. */
  participants: Record<string, ParticipantsByChannel>;
}

interface UsedStores {
  users: StoreApi<UsersState>;
  members: StoreApi<MembersState>;
  voiceStates: StoreApi<VoiceStatesState>;
}

const isSameList = (a: VoiceParticipant[] | undefined, b: VoiceParticipant[]) => {
  return a?.length === b.length && a.every((participant, index) => participant === b[index]);
};

/** Returns `previous`, or the lists in it, where nothing changed. */
const calculateGuild = (
  states: VoiceStatesByUser,
  users: Record<string, User>,
  members: Record<string, Member> | undefined,
  previous: ParticipantsByChannel = {},
): ParticipantsByChannel => {
  const known = new Map(
    Object.values(previous)
      .flat()
      .map((participant) => [participant.state.user_id, participant]),
  );

  let hasChanged = known.size !== Object.keys(states).length;

  const participants = Object.values(states).map((state) => {
    const { user_id: userId } = state;
    const participant = createParticipant(state, users[userId], members?.[userId]);
    const old = known.get(userId);

    if (old && isSameParticipant(old, participant)) {
      return old;
    }

    hasChanged = true;

    return participant;
  });

  if (!hasChanged) {
    return previous;
  }

  const byChannel = Map.groupBy(participants, ({ state }) => state.channel_id);

  const entries = [...byChannel].map(([channelId, list]) => {
    const sorted = sortParticipants(list);

    return [channelId, isSameList(previous[channelId], sorted) ? previous[channelId] : sorted] as const;
  });

  return Object.fromEntries(entries);
};

/** Who is in each voice channel, with their names, sorted. */
export const createVoiceParticipantsStore = (stores: UsedStores): StoreApi<VoiceParticipantsState> => {
  return createDerivedStore<VoiceParticipantsState>(
    [stores.users, stores.members, stores.voiceStates],
    { participants: {} },
    ({ participants: previous }) => {
      const { users } = stores.users.getState();
      const { members } = stores.members.getState();

      const participants = Object.fromEntries(
        Object.entries(stores.voiceStates.getState().voiceStates).map(([guildId, states]) => [
          guildId,
          calculateGuild(states, users, members[guildId], previous[guildId]),
        ]),
      );

      const ids = Object.keys(participants);

      const isSame =
        ids.length === Object.keys(previous).length && ids.every((id) => participants[id] === previous[id]);

      return { participants: isSame ? previous : participants };
    },
  );
};
