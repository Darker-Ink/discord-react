import { useMemo } from 'react';
import { profiles } from '@discord-react/settings';
import type { APIResolvedUser } from 'discord-mana';

/** The user without the extras that are turned off in the settings. Use it wherever a user is shown. */
export const useVisibleUser = <User extends APIResolvedUser>(user: User): User => {
  const clanTags = profiles.use('clanTags');
  const avatarDecorations = profiles.use('avatarDecorations');
  const nameplates = profiles.use('nameplates');

  return useMemo(
    () => ({
      ...user,
      primary_guild: clanTags ? user.primary_guild : null,
      avatar_decoration_data: avatarDecorations ? user.avatar_decoration_data : null,
      collectibles: nameplates ? user.collectibles : { ...user.collectibles, nameplate: null },
    }),
    [user, clanTags, avatarDecorations, nameplates],
  );
};
