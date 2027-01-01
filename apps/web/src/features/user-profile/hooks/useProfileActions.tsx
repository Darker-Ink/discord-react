import { getBadgeId, Permissions } from '@discord/core';
import { openMediaViewer, type APIProfileUser, type UserProfileActions } from 'discord-mana';
import { useMemo } from 'react';
import { useLocation } from 'wouter';
import { connectService } from '@/features/account';
import { addApp, openReportProfile } from '@/features/apps';
import {
  BadgeEditor,
  BadgeTooltip,
  openBadgeDirectory,
  setBadgeEditorOpen,
  useBadgeEditorOpen,
} from '@/features/badges';
import { DirectMessageInput } from '@/features/composer';
import { openConversation } from '@/features/dms';
import { useInvitableGuilds } from '@/features/invites/hooks/useInvitableGuilds';
import { inviteUserToGuild } from '@/features/invites/lib/inviteUserToGuild';
import { openModView, useCanOpenModView } from '@/features/mod-view';
import { openActivityPrivacy, openConnections } from '@/features/recent-activity';
import { useSpotifyProfileActions } from '@/features/spotify';
import { EmptyStatus } from '@/features/user-profile/components/EmptyStatus';
import { ProfileRoles } from '@/features/user-profile/components/roles/ProfileRoles';
import { editProfile } from '@/features/user-profile/lib/editProfile';
import { openFullProfile } from '@/features/user-profile/lib/openFullProfile';
import {
  acceptFriend,
  addFriend,
  declineRequest,
  openCustomStatus,
  unblockUser,
  unignoreUser,
  userModals,
} from '@/features/users';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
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
export const useProfileActions = (profileUser: APIProfileUser, guildId: string | null): UserProfileActions => {
  const [, navigate] = useLocation();
  const isBadgeEditorOpen = useBadgeEditorOpen();
  const spotify = useSpotifyProfileActions();
  const isDeveloper = useDeveloperMode();
  const canGiveRoles = useGuildPermissions(guildId ?? '').can(Permissions.ManageRoles);
  const canOpenModView = useCanOpenModView(guildId);
  const invitableGuilds = useInvitableGuilds(profileUser, guildId);

  return useMemo(
    () => ({
      onAddFriend: (user) => addFriend(user),
      onAcceptRequest: (user) => acceptFriend(user),
      onIgnoreRequest: ({ id }) => void declineRequest(id),
      onRemoveFriend: (user) => void userModals.removeFriend.open({ user }),
      onShareProfile: (user) => void userModals.shareProfile.open({ user }),
      onIgnore: (user) => void userModals.ignore.open({ user }),
      onUnignore: (user) => void unignoreUser(user),
      onBlock: (user) => void userModals.block.open({ user }),
      onUnblock: (user) => void unblockUser(user),
      onReport: (user, guildId) => void openReportProfile(user, guildId ?? undefined),
      onUpdateNote: ({ id }, note) => client.users.setNote(id, note).catch(() => undefined),
      onOpenProfile: (user, { guildId, tab }) => openFullProfile(user, guildId, { tab }),
      onEditNote: (user) => openFullProfile(user, null, { focusesNote: true }),
      onEditProfile: editProfile,
      EmptyStatus,
      onEditCustomStatus: () => openCustomStatus(),
      onClearCustomStatus: () => void client.settings.setCustomStatus(null),
      onConnectAccounts: openConnections,
      onAddGame: openActivityPrivacy,
      onConnectConsole: (platform) => void connectService(platform),

      hasConsoleAccount: (platform) => {
        return client.stores.account.getState().connections.some(({ type }) => type === platform);
      },

      ...spotify,

      BadgeTooltip,
      onOpenBadge: (userId, badge) => openBadgeDirectory({ userId, badgeId: badge && getBadgeId(badge.id) }),

      badgeEditor: {
        isOpen: isBadgeEditorOpen,
        onOpenChange: setBadgeEditorOpen,
        render: (props) => <BadgeEditor {...props} />,
      },

      onSendMessage: ({ id }) => void openConversation(id),
      onAddApp: addApp,
      onCopyUserInfo: isDeveloper ? (text) => void navigator.clipboard.writeText(text) : undefined,
      invitableGuilds,

      onInviteToServer: ({ id }, invitedTo) => {
        const guild = invitableGuilds.find((invitable) => invitable.id === invitedTo);

        return guild && inviteUserToGuild(guild, id);
      },

      canGiveRoles,
      onOpenModView: canOpenModView && guildId !== null ? ({ id }) => openModView(guildId, id) : undefined,
      Roles: ProfileRoles,
      onOpenAvatar: (_user, url) => openAvatar(url),
      onOpenMutualGuild: (guildId) => navigate(getChannelPath(guildId)),
      renderMessageInput: (props) => <DirectMessageInput {...props} />,
      onOpenMutualFriend: (user) => openFullProfile(user),
    }),
    [navigate, isBadgeEditorOpen, spotify, isDeveloper, canGiveRoles, canOpenModView, guildId, invitableGuilds],
  );
};
