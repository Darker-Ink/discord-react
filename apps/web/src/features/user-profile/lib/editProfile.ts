import type { APIProfileUser } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { openFullProfile } from './openFullProfile';

/** Opens the user's own profile, where everything on it can be changed. With a server it's the one they have there. */
export const editProfile = (guildId: string | null = null) => {
  const { user } = client.stores.currentUser.getState();

  if (user) {
    openFullProfile(user as APIProfileUser, guildId);
  }
};
