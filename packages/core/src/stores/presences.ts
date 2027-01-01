import { ME } from '@core/constants';
import type { AppDispatcher } from '@core/events';
import { toPresence, type RawPresence } from '@core/gateway/normalize';
import { copyToChange, isEqual, omit } from '@core/lib';
import { getShownActivities } from '@core/presences';
import { getNewestPresence, isVisible } from '@core/presences/newestPresence';
import type { Presence } from '@core/types';
import { createEventStore } from './createEventStore';
import type { createCurrentUserStore } from './currentUser';
import { getListMembers } from './listMembers';

type PresencesByUser = Record<string, Presence>;

export interface PresencesState {
  /** By user id. People who aren't in here are offline, as far as we know. */
  presences: PresencesByUser;

  /** Server id, or `ME` for friends, then user id. What someone shows can depend on the server. */
  byGuild: Record<string, PresencesByUser>;
}

interface UsedStores {
  currentUser: ReturnType<typeof createCurrentUserStore>;
}

const EMPTY: PresencesState = { presences: {}, byGuild: {} };

/** Someone's presence in a server, or in general without one. Undefined for people who are offline. */
export const getPresence = ({ presences, byGuild }: PresencesState, userId: string, guildId?: string | null) => {
  const presence = guildId ? byGuild[guildId]?.[userId] : presences[userId];

  return presence?.status === 'offline' ? undefined : presence;
};

/** Without the time, which is new in every presence. */
const isSamePresence = (a: Presence | undefined, b: Presence | undefined) => {
  return a?.status === b?.status && isEqual({ ...a, processed_at_timestamp: 0 }, { ...b, processed_at_timestamp: 0 });
};

const toStored = (presence: Presence, known: Presence | undefined): Presence => {
  const activities = getShownActivities(presence.activities);

  return {
    user: { id: presence.user.id },
    status: presence.status,
    client_status: presence.client_status,
    activities: known && isEqual(known.activities, activities) ? known.activities : activities,
    hidden_activities: presence.hidden_activities ?? [],
    processed_at_timestamp: presence.processed_at_timestamp,
  };
};

const findPresences = (guilds: PresencesByUser[], userId: string) => {
  const found: Presence[] = [];

  for (const guild of guilds) {
    const presence = guild[userId];

    if (presence) {
      found.push(presence);
    }
  }

  return found;
};

/** What's shown in general, after something about these people changed. */
const updateNewest = (presences: PresencesByUser, byGuild: PresencesState['byGuild'], userIds: Iterable<string>) => {
  const guilds = Object.values(byGuild);
  let next = presences;
  let hasChanged = false;

  for (const userId of userIds) {
    const newest = getNewestPresence(findPresences(guilds, userId));

    if (isSamePresence(presences[userId], newest)) {
      continue;
    }

    next = hasChanged ? next : copyToChange(next);
    hasChanged = true;

    if (newest) {
      next[userId] = newest;
    } else {
      delete next[userId];
    }
  }

  return next;
};

export const createPresencesStore = (dispatcher: AppDispatcher, { currentUser }: UsedStores) => {
  /** The gateway only sends the presences of other people, except in member lists. */
  const isOther = ({ user }: Presence) => user.id !== currentUser.getState().user?.id;

  const addPresences = (state: PresencesState, added: Presence[]): PresencesState => {
    const byGuild = copyToChange(state.byGuild);
    const changedIds = new Set<string>();

    for (const [guildId, presences] of Map.groupBy(added.filter(isOther), ({ guild_id: id }) => id ?? ME)) {
      const guild = copyToChange(byGuild[guildId] ?? {});

      for (const presence of presences) {
        const { id } = presence.user;

        // Most of a server's members are offline, and that's the same as not knowing them.
        if (!isVisible(presence) && !Object.values(byGuild).some((known) => id in known)) {
          continue;
        }

        guild[id] = toStored(presence, guild[id]);
        changedIds.add(id);
      }

      byGuild[guildId] = guild;
    }

    return changedIds.size > 0 ? { byGuild, presences: updateNewest(state.presences, byGuild, changedIds) } : state;
  };

  const addRaw = (state: PresencesState, guildId: string, presences: RawPresence[]) => {
    return addPresences(
      state,
      presences.map((presence) => ({ ...toPresence(presence), guild_id: guildId })),
    );
  };

  const removeGuild = (state: PresencesState, guildId: string): PresencesState => {
    const removed = state.byGuild[guildId];
    const byGuild = omit(state.byGuild, guildId);

    return removed ? { byGuild, presences: updateNewest(state.presences, byGuild, Object.keys(removed)) } : state;
  };

  const removePerson = (state: PresencesState, guildId: string, userId: string): PresencesState => {
    if (!state.byGuild[guildId]?.[userId]) {
      return state;
    }

    const byGuild = { ...state.byGuild, [guildId]: omit(state.byGuild[guildId], userId) };

    return { byGuild, presences: updateNewest(state.presences, byGuild, [userId]) };
  };

  return createEventStore<PresencesState>({
    initialState: EMPTY,
    handlers: {
      // Everyone's comes right after READY. Until then the ones from before are still a better guess than offline.
      READY_SUPPLEMENTAL: (_state, { presences }) => addPresences(EMPTY, presences),

      GUILD_CREATE: (state, { presences }) => addPresences(state, presences),
      GUILD_DELETE: (state, { id }) => removeGuild(state, id),
      GUILD_MEMBER_REMOVE: (state, { guild_id: guildId, user }) => removePerson(state, guildId, user.id),

      GUILD_MEMBERS_CHUNK: (state, { guild_id: guildId, presences = [] }) => addRaw(state, guildId, presences),

      GUILD_MEMBER_LIST_UPDATE: (state, { guild_id: guildId, ops }) => {
        return addRaw(
          state,
          guildId,
          getListMembers(ops).flatMap(({ presence }) => presence ?? []),
        );
      },

      THREAD_MEMBER_LIST_UPDATE: (state, { guild_id: guildId, members, presences = [] }) => {
        return addRaw(state, guildId, [...members.flatMap(({ presence }) => presence ?? []), ...presences]);
      },

      THREAD_MEMBERS_UPDATE: (state, { guild_id: guildId, added_members: added = [] }) => {
        return addRaw(
          state,
          guildId,
          added.flatMap(({ presence }) => presence ?? []),
        );
      },

      PRESENCE_UPDATE: (state, presence) => addRaw(state, presence.guild_id ?? ME, [presence]),
      PRESENCES_REPLACE: (state, presences) => addRaw(removeGuild(state, ME), ME, presences),

      // Nobody tells us about them in general anymore.
      RELATIONSHIP_REMOVE: (state, { id }) => removePerson(state, ME, id),

      LOGOUT: () => EMPTY,
    },
  })(dispatcher);
};
