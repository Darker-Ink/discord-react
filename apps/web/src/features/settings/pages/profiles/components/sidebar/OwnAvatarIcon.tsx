import { AvatarSizes } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useCurrentUser } from '@/shared/hooks/useEntities';

/** In the place of an icon. */
export const OwnAvatarIcon = ({ className }: { className?: string }) => {
  const user = useCurrentUser();

  return user && <UserAvatar user={user} size={AvatarSizes.SIZE_20} className={className} />;
};
