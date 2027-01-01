import type { Member } from '@discord-react/core';
import { getUnicodeEmojiBySurrogates, type MessageResolvers } from 'discord-mana';
import { getAvatarURL } from '@/shared/lib/avatars';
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

    getAvatarURL: (user, size, animate) => {
      return user.id === CLYDE_ID ? CLYDE_AVATAR : getAvatarURL(user, guildId, { size, animate });
    },

    getEmojiName: ({ id, name }) => (id ? name : (getUnicodeEmojiBySurrogates(name ?? '')?.names[0] ?? name)),
  };
};
