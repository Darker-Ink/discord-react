import { getDefaultAvatarURL, getDefaultGuildMemberAvatarURL, getDefaultUserAvatarURL } from 'discord-mana';
import type { APIResolvedUser } from 'discord-mana';
import { client } from './client';

interface AvatarOptions {
  size: number;

  /** Animated ones stay still without it. */
  animate?: boolean;
}

/** Someone's picture, with the one they have in this server if there is one. */
export const getAvatarURL = (user: APIResolvedUser, guildId: string | null | undefined, options: AvatarOptions) => {
  const { size, animate: canAnimate = false } = options;
  const memberAvatar = client.stores.members.getState().members[guildId ?? '']?.[user.id]?.avatar;

  if (guildId && memberAvatar) {
    return getDefaultGuildMemberAvatarURL({ userId: user.id, guildId, avatar: memberAvatar, canAnimate, size });
  }

  return user.avatar
    ? getDefaultUserAvatarURL({ userId: user.id, avatar: user.avatar, canAnimate, size })
    : getDefaultAvatarURL(user, size);
};
