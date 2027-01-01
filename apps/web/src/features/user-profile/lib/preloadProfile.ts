import { ME, type ProfileRequestType } from '@discord/core';
import { isNonUserBot, type APIProfileUser } from 'discord-mana';
import { client } from '@/shared/lib/client';

/** Resolves once a popout has something to show. An old profile is good enough until the new one is there. */
export const preloadProfile = async (
  user: APIProfileUser,
  guildId: string | null,
  type: ProfileRequestType = 'popout',
) => {
  if (isNonUserBot(user)) {
    return;
  }

  const isLoaded = client.stores.profiles.getState().profiles[user.id]?.[guildId ?? ME]?.profile;
  const request = client.users.loadProfile(user.id, guildId, type);

  if (!isLoaded) {
    await request;
  }
};
