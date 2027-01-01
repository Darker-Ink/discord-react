import { isBlockedOrIgnored, TYPING_DURATION, type Channel } from '@discord/core';
import { typing as typingSettings } from '@discord/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useNow } from '@/shared/hooks/useNow';
import { getDisplayName } from '@/shared/lib/names';

const NOBODY: Record<string, number> = {};

export interface Typist {
  userId: string;
  name: string;
}

/** Everyone else who is typing. Without anyone here, the line about them doesn't show. */
export const useTypists = ({ id, guild_id: guildId }: Channel): Typist[] => {
  const starts = useClientStore('typing', ({ typing }) => typing[id] ?? NOBODY);
  const currentUserId = useCurrentUser()?.id;
  const areShown = typingSettings.use('showsOthers');
  const now = useNow(Math.max(0, ...Object.values(starts)) + TYPING_DURATION);

  const userIds = useClientStore('relationships', (state) => {
    if (!areShown) {
      return [];
    }

    return Object.keys(starts).filter((userId) => {
      const isActive = now - starts[userId] < TYPING_DURATION;

      return isActive && userId !== currentUserId && !isBlockedOrIgnored(state, userId);
    });
  });

  const members = useClientStore('members', (state) => userIds.map((userId) => state.members[guildId ?? '']?.[userId]));
  const users = useClientStore('users', (state) => userIds.map((userId) => state.users[userId]));

  return users.flatMap((user, index) => (user ? { userId: user.id, name: getDisplayName(user, members[index]) } : []));
};
