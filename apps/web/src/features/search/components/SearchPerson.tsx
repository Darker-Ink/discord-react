import type { User } from '@discord/core';
import { Avatar, Text, type AvatarSize } from 'discord-mana';
import { useMember } from '@/shared/hooks/useEntities';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getDisplayName } from '@/shared/lib/names';

interface SearchPersonProps {
  user: User;

  /** They have their own name and avatar in a server. */
  guildId: string | null;
}

export const SearchAvatar = ({ user, guildId, size }: SearchPersonProps & { size: AvatarSize }) => (
  <Avatar src={getAvatarURL(user, guildId, { size: 20 })} size={size} aria-label={user.username} />
);

export const SearchPersonName = ({ user, guildId }: SearchPersonProps) => {
  const nickname = useMember(guildId, user.id)?.nick;

  return (
    <Text variant="body-sm/semibold" color="text-default">
      {nickname || getDisplayName(user)}
    </Text>
  );
};
