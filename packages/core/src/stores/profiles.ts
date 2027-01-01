import { ME } from '@core/constants';
import { omit, updateKey } from '@core/lib';
import type { Profile } from '@core/types';
import { createEventStore } from './createEventStore';

export interface LoadedProfile {
  /** Null when Discord doesn't show it. */
  profile: Profile | null;

  /** 0 when something changed since. It's still good to show until it's loaded again. */
  loadedAt: number;

  /** Why the last try failed. */
  errorStatus?: number;
}

export interface ProfilesState {
  /** User id, then the server it was opened in. `ME` when it wasn't in one. */
  profiles: Record<string, Record<string, LoadedProfile>>;
}

type UserProfiles = Record<string, LoadedProfile>;

const mapProfiles = (profiles: UserProfiles, update: (loaded: LoadedProfile, guildId: string) => LoadedProfile) => {
  return Object.fromEntries(Object.entries(profiles).map(([guildId, loaded]) => [guildId, update(loaded, guildId)]));
};

const markOld = (profiles: UserProfiles) => {
  return mapProfiles(profiles, (loaded) => ({ ...loaded, loadedAt: 0, errorStatus: undefined }));
};

const markUserOld = ({ profiles }: ProfilesState, userId: string) => {
  return { profiles: updateKey(profiles, userId, markOld) };
};

/** They all have mutual servers in them. */
const markAllOld = ({ profiles }: ProfilesState) => ({
  profiles: Object.fromEntries(Object.entries(profiles).map(([userId, loaded]) => [userId, markOld(loaded)])),
});

/** Profiles that were opened before, so they're there at once the next time. `users.loadProfile` fills it. */
export const createProfilesStore = createEventStore<ProfilesState>({
  initialState: { profiles: {} },
  handlers: {
    PROFILE_LOADED: ({ profiles }, { userId, guildId, profile }) => ({
      profiles: {
        ...profiles,
        [userId]: { ...profiles[userId], [guildId ?? ME]: { profile, loadedAt: Date.now() } },
      },
    }),

    PROFILE_LOAD_FAILED: ({ profiles }, { userId, guildId, status }) => {
      const known = profiles[userId]?.[guildId ?? ME];
      const failed = { profile: known?.profile ?? null, loadedAt: Date.now(), errorStatus: status };

      return { profiles: { ...profiles, [userId]: { ...profiles[userId], [guildId ?? ME]: failed } } };
    },

    PROFILE_UPDATED: ({ profiles }, { userId, guildId, metadata }) => ({
      profiles: updateKey(profiles, userId, (loaded) => {
        return mapProfiles(loaded, (entry, openedIn) => {
          if (!entry.profile || (guildId && guildId !== openedIn)) {
            return entry;
          }

          const field = guildId ? 'guild_member_profile' : 'user_profile';

          return { ...entry, profile: { ...entry.profile, [field]: { ...entry.profile[field], ...metadata } } };
        });
      }),
    }),

    PROFILE_FIELDS_CHANGE: ({ profiles }, { userId, fields }) => ({
      profiles: updateKey(profiles, userId, (loaded) => {
        return mapProfiles(loaded, ({ profile, ...entry }) => ({
          ...entry,
          profile: profile && { ...profile, ...fields },
        }));
      }),
    }),

    PROFILE_OUTDATED: (state, { userId }) => markUserOld(state, userId),
    USER_UPDATE: (state, { id }) => markUserOld(state, id),
    GUILD_MEMBER_ADD: (state, { user }) => markUserOld(state, user.id),
    GUILD_MEMBER_UPDATE: (state, { user }) => markUserOld(state, user.id),
    GUILD_MEMBER_REMOVE: (state, { user }) => markUserOld(state, user.id),
    RELATIONSHIP_ADD: (state, { id }) => markUserOld(state, id),
    RELATIONSHIP_UPDATE: (state, { id }) => markUserOld(state, id),
    RELATIONSHIP_REMOVE: (state, { id }) => markUserOld(state, id),

    GUILD_CREATE: markAllOld,

    GUILD_DELETE: (state, { id }) => {
      const { profiles } = markAllOld(state);

      return {
        profiles: Object.fromEntries(Object.entries(profiles).map(([userId, loaded]) => [userId, omit(loaded, id)])),
      };
    },

    LOGOUT: () => ({ profiles: {} }),
  },
});
