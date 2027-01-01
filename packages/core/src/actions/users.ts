import { ME, MINUTE, Routes } from '@core/constants';
import { APIError } from '@core/rest';
import type { Profile, User } from '@core/types';
import type { ActionContext } from './context';

/** Profiles that were loaded in this time are good enough. The same goes for errors that won't go away. */
const PROFILE_LIFETIME = MINUTE;

/** Where a profile opens, for Discord's server. */
export type ProfileRequestType = 'popout' | 'account_popout';

const LASTING_ERRORS: ReadonlySet<number | undefined> = new Set([404, 429]);

export const createUserActions = ({ rest, dispatcher, stores }: ActionContext) => {
  /** Profiles on their way. */
  const loading = new Map<string, Promise<void>>();

  /** How often someone's profile was changed here. */
  const changes = new Map<string, number>();

  dispatcher.subscribe('PROFILE_UPDATED', ({ userId }) => changes.set(userId, (changes.get(userId) ?? 0) + 1));

  const needsProfile = (userId: string, guildId: string | null) => {
    const loaded = stores.profiles.getState().profiles[userId]?.[guildId ?? ME];

    if (!loaded || Date.now() - loaded.loadedAt >= PROFILE_LIFETIME) {
      return true;
    }

    return loaded.errorStatus !== undefined && !LASTING_ERRORS.has(loaded.errorStatus);
  };

  const fetchProfile = async (userId: string, guildId: string | null, type?: ProfileRequestType): Promise<void> => {
    const changesBefore = changes.get(userId);
    const isOwn = stores.currentUser.getState().user?.id === userId;
    const isBot = stores.users.getState().users[userId]?.bot ?? false;

    try {
      const profile = await rest.get<Profile>(Routes.users.profile(userId), {
        query: {
          type,
          with_mutual_guilds: !isOwn,
          with_mutual_friends: !isOwn && !isBot,
          with_mutual_friends_count: false,
          guild_id: guildId,
        },
      });

      // The answer can be from before the change.
      if (changes.get(userId) !== changesBefore) {
        return await fetchProfile(userId, guildId, type);
      }

      dispatcher.dispatch('PROFILE_LOADED', { userId, guildId, profile });
    } catch (error) {
      // Discord doesn't show the profiles of strangers. Their name and picture are known without it.
      dispatcher.dispatch('PROFILE_LOAD_FAILED', {
        userId,
        guildId,
        status: error instanceof APIError ? error.status : 0,
      });
    }
  };

  const setNote = (userId: string, note: string) => dispatcher.dispatch('USER_NOTE_UPDATE', { id: userId, note });

  return {
    /** Loads someone's profile into the store, if it isn't there or something changed. It never rejects. */
    loadProfile: (userId: string, guildId: string | null = null, type?: ProfileRequestType) => {
      const key = `${userId}:${guildId}`;
      const current = loading.get(key);

      if (current) {
        return current;
      }

      if (!needsProfile(userId, guildId)) {
        return Promise.resolve();
      }

      const request = fetchProfile(userId, guildId, type).finally(() => loading.delete(key));

      loading.set(key, request);

      return request;
    },

    get: (userId: string) => rest.get<User>(Routes.users.root(userId)),

    getMutualFriends: (userId: string) => rest.get<User[]>(Routes.relationships.of(userId)),

    /** Never rejects. Without a connection, the note just isn't there. */
    loadNote: async (userId: string) => {
      if (userId in stores.notes.getState().notes) {
        return;
      }

      try {
        const { note } = await rest.get<{ note: string }>(Routes.me.note(userId));

        setNote(userId, note);
      } catch (error) {
        // This is how Discord says that there's no note.
        if (error instanceof APIError && error.status === 404) {
          setNote(userId, '');
        }
      }
    },

    setNote: async (userId: string, note: string) => {
      const previous = stores.notes.getState().notes[userId];

      setNote(userId, note);

      try {
        await rest.put(Routes.me.note(userId), { body: { note }, waitsForRateLimits: true });
      } catch (error) {
        setNote(userId, previous ?? '');

        throw error;
      }
    },
  };
};
