import type { Member } from '@discord-react/core';
import {
  getDefaultAvatarURL,
  getDefaultGuildMemberAvatarURL,
  getDefaultUserAvatarURL,
  getUnicodeEmojiBySurrogates,
  type MessageResolvers,
} from 'discord-mana';
import { CLYDE_AVATAR, CLYDE_ID } from '@/shared/lib/clyde';
import { createResolvers } from '@/shared/lib/resolvers';
import { getVisibleUser, type VisibleUserParts } from '@/shared/lib/visibleUser';

/** `createResolvers` with what messages need on top of mentions. */
export const createRowResolvers = (
  guildId: string | null,
  parts: VisibleUserParts,
  canSend: boolean,
): MessageResolvers => {
  const resolvers = createResolvers(guildId);
  const getMember = (userId: string) => resolvers.resolveMember?.(userId) as Member | undefined;

  return {
    ...resolvers,

    resolveUser: (id) => {
      const user = resolvers.resolveUser?.(id);

      return user && getVisibleUser(user, parts);
    },

    resolveMember: (id) => {
      const member = getMember(id);

      return member && !parts.avatarDecorations ? { ...member, avatar_decoration_data: null } : member;
    },

    // "Wave to say hi!" is only for people who can write here.
    resolveChannel: (id) => {
      const channel = resolvers.resolveChannel?.(id);

      return channel && { ...channel, can_send_messages: canSend };
    },

    getAvatarURL: (user, size, animate = false) => {
      if (user.id === CLYDE_ID) {
        return CLYDE_AVATAR;
      }

      const memberAvatar = getMember(user.id)?.avatar;

      if (guildId && memberAvatar) {
        return getDefaultGuildMemberAvatarURL({
          userId: user.id,
          guildId,
          avatar: memberAvatar,
          canAnimate: animate,
          size,
        });
      }

      return user.avatar
        ? getDefaultUserAvatarURL({ userId: user.id, avatar: user.avatar, canAnimate: animate, size })
        : getDefaultAvatarURL(user, size);
    },

    getEmojiName: ({ id, name }) => (id ? name : (getUnicodeEmojiBySurrogates(name ?? '')?.names[0] ?? name)),
  };
};
