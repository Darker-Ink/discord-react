import { useMemo } from 'react';
import { names, profiles } from '@discord/settings';
import type { APIResolvedUser } from 'discord-mana';
import { getVisibleUser, type VisibleUserParts } from '@/shared/lib/visibleUser';

/** What the settings say to show of people. For looking up many of them, use `getVisibleUser` with it. */
export const useVisibleUserParts = (): VisibleUserParts => {
  const clanTags = names.use('clanTags');
  const avatarDecorations = profiles.use('avatarDecorations');
  const nameplates = profiles.use('nameplates');

  return useMemo(() => ({ clanTags, avatarDecorations, nameplates }), [clanTags, avatarDecorations, nameplates]);
};

/** Removes what's turned off in the settings. Use it wherever a user is shown. */
export const useVisibleUser = <User extends APIResolvedUser>(user: User): User => {
  const parts = useVisibleUserParts();

  return useMemo(() => getVisibleUser(user, parts), [user, parts]);
};
