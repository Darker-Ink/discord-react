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

/** What a server member has of their own, instead of what the user has. */
interface MemberParts {
  avatar_decoration_data?: unknown;
  collectibles?: { nameplate?: unknown } | null;
}

/** Removes what's turned off in the settings. */
export const getVisibleMember = <Member extends MemberParts>(
  member: Member,
  { avatarDecorations, nameplates }: VisibleUserParts,
): Member => ({
  ...member,
  avatar_decoration_data: avatarDecorations ? member.avatar_decoration_data : null,
  collectibles: nameplates ? member.collectibles : { ...member.collectibles, nameplate: null },
});
