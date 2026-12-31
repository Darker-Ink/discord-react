import { openMediaViewer, openModal, type UserProfileActions } from 'discord-mana';
import { useMemo } from 'react';
import { useLocation } from 'wouter';
import { FullProfile } from '@/features/user-profile/components/FullProfile';
import { getChannelPath } from '@/shared/lib/routes';

const AVATAR_SIZE = 1024;

const openAvatar = (url: string) => {
  const original = new URL(url, location.href);

  original.searchParams.set('size', String(AVATAR_SIZE));

  openMediaViewer({
    items: [{ type: 'IMAGE', url: original.href, original: original.href, width: AVATAR_SIZE, height: AVATAR_SIZE }],
  });
};

/** What the buttons on profiles do. The ones that are missing here aren't shown. */
export const useProfileActions = (): UserProfileActions => {
  const [, navigate] = useLocation();

  return useMemo(
    () => ({
      onCopyUserId: ({ id }) => void navigator.clipboard.writeText(id),
      onOpenAvatar: (_user, url) => openAvatar(url),
      onOpenMutualGuild: (guildId) => navigate(getChannelPath(guildId)),
      onOpenMutualFriend: (user) => void openModal((props) => <FullProfile {...props} user={user} />),
    }),
    [navigate],
  );
};
