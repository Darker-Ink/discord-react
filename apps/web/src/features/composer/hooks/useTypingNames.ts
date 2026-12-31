import { isBlockedOrIgnored, TYPING_DURATION, type Channel } from '@discord-react/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useNow } from '@/shared/hooks/useNow';
import { getDisplayName } from '@/shared/lib/names';

const NOBODY: Record<string, number> = {};

/** The names of everyone else who is typing. */
export const useTypingNames = ({ id, guild_id: guildId }: Channel) => {
  const starts = useClientStore('typing', ({ typing }) => typing[id] ?? NOBODY);
  const currentUserId = useCurrentUser()?.id;
  const now = useNow(Math.max(0, ...Object.values(starts)) + TYPING_DURATION);

  const userIds = useClientStore('relationships', (state) => {
    return Object.keys(starts).filter((userId) => {
      const isActive = now - starts[userId] < TYPING_DURATION;

      return isActive && userId !== currentUserId && !isBlockedOrIgnored(state, userId);
    });
  });

  const members = useClientStore('members', (state) => userIds.map((userId) => state.members[guildId ?? '']?.[userId]));
  const users = useClientStore('users', (state) => userIds.map((userId) => state.users[userId]));

  return users.flatMap((user, index) => (user ? getDisplayName(user, members[index]) : []));
};
