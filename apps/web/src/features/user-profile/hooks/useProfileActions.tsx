import { openMediaViewer, type UserProfileActions } from 'discord-mana';
import { useMemo } from 'react';
import { useLocation } from 'wouter';
import { DirectMessageInput } from '@/features/composer';
import { saveNote } from '@/features/user-profile/lib/noteStore';
import { openConversation } from '@/features/dms';
import { openFullProfile } from '@/features/user-profile/lib/openFullProfile';
import { addFriend, openCustomStatus, userModals } from '@/features/users';
import { client } from '@/shared/lib/client';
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
      onAddFriend: addFriend,
      onRemoveFriend: (user) => void userModals.removeFriend.open({ user }),
      onIgnore: (user) => void userModals.ignore.open({ user }),
      onBlock: (user) => void userModals.block.open({ user }),
      onUpdateNote: ({ id }, note) => saveNote(id, note),
      onEditNote: (user) => openFullProfile(user, null, { focusesNote: true }),
      onEditCustomStatus: openCustomStatus,
      onClearCustomStatus: () => void client.settings.setCustomStatus(null),
      onSendMessage: ({ id }) => void openConversation(id),
      onCopyUserId: ({ id }) => void navigator.clipboard.writeText(id),
      onOpenAvatar: (_user, url) => openAvatar(url),
      onOpenMutualGuild: (guildId) => navigate(getChannelPath(guildId)),
      renderMessageInput: (props) => <DirectMessageInput {...props} />,
      onOpenMutualFriend: (user) => openFullProfile(user),
    }),
    [navigate],
  );
};
