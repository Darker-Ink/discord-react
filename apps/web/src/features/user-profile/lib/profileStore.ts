import type { APIUserProfile } from 'discord-mana';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';

const LOAD_OPTIONS = {
  with_mutual_guilds: true,
  with_mutual_friends: true,
};

/** Profiles that were opened before, so they're there at once the next time. By `getProfileKey`. */
export const profileStore = createStore<Record<string, APIUserProfile>>()(() => ({}));

clearOnLogout(profileStore);

export const getProfileKey = (userId: string, guildId: string | null) => `${userId}:${guildId ?? ''}`;

export const loadProfile = async (userId: string, guildId: string | null) => {
  const query = { ...LOAD_OPTIONS, guild_id: guildId ?? undefined };

  try {
    const profile = await client.rest.get<APIUserProfile>(`/users/${userId}/profile`, { query });

    profileStore.setState({ [getProfileKey(userId, guildId)]: profile });
  } catch {
    // Discord doesn't show the profiles of strangers. Their name and picture are known without it.
  }
};
