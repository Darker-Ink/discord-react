import { useMemo } from 'react';
import type { UserProfileActions } from 'discord-mana';
import { openConversation } from '@/features/dms';
import {
  alwaysShowIgnoredProfiles,
  declineRequest,
  inviteToServer,
  unblockUser,
  unignoreUser,
} from '@/features/users/lib/actions';
import { acceptFriend, addFriend } from '@/features/users/lib/relationships';
import { userModals } from '@/features/users/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { client } from '@/shared/lib/client';

export interface InvitableGuild {
  id: string;
  name: string;

  /** Where the invite leads to. */
  channelId: string;
}

const NO_GUILDS: InvitableGuild[] = [];

/** What the buttons and menus of profiles do. */
export const useProfileActions = (invitableGuilds = NO_GUILDS): UserProfileActions => {
  const alwaysShowsIgnored = useClientStore('userSettings', ({ settings }) => {
    return settings?.safetySettings?.ignoreProfileSpeedbumpDisabled ?? false;
  });

  const isDeveloper = useDeveloperMode();

  return useMemo(
    () => ({
      onSendMessage: ({ id }) => void openConversation(id),
      onAddFriend: (user) => addFriend(user),
      onAcceptRequest: (user) => acceptFriend(user),
      onIgnoreRequest: ({ id }) => void declineRequest(id),
      onRemoveFriend: (user) => void userModals.removeFriend.open({ user }),
      onShareProfile: (user) => void userModals.shareProfile.open({ user }),
      onIgnore: (user) => void userModals.ignore.open({ user }),
      onUnignore: (user) => void unignoreUser(user),
      alwaysShowsIgnored,
      onAlwaysShowIgnored: () => void alwaysShowIgnoredProfiles(),
      onBlock: (user) => void userModals.block.open({ user }),
      onUnblock: (user) => void unblockUser(user),
      onUpdateNote: ({ id }, note) => client.users.setNote(id, note),
      onCopyUserInfo: isDeveloper ? (text) => void navigator.clipboard.writeText(text) : undefined,
      invitableGuilds,

      onInviteToServer: ({ id }, guildId) => {
        const guild = invitableGuilds.find((invitable) => invitable.id === guildId);

        return guild && inviteToServer(id, guild.channelId);
      },
    }),
    [invitableGuilds, alwaysShowsIgnored, isDeveloper],
  );
};
