import type { APIResolvedUser } from 'discord-mana';

export interface VisibleUserParts {
  clanTags: boolean;
  avatarDecorations: boolean;
  nameplates: boolean;
}

/** Removes what's turned off in the settings. */
export const getVisibleUser = <User extends APIResolvedUser>(
  user: User,
  { clanTags, avatarDecorations, nameplates }: VisibleUserParts,
): User => ({
  ...user,
  primary_guild: clanTags ? user.primary_guild : null,
  avatar_decoration_data: avatarDecorations ? user.avatar_decoration_data : null,
  collectibles: nameplates ? user.collectibles : { ...user.collectibles, nameplate: null },
});
