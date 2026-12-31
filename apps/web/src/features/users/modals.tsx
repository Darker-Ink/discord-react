import { defineConfirm, defineModal } from '@/features/modals';
import type { Person } from '@/shared/lib/userNames';
import { acceptStranger, removeFriend } from './lib/actions';

export const userModals = {
  profile: defineModal(() => import('./components/ProfileModal').then((module) => module.ProfileModal), {
    stackNextByDefault: true,
  }),

  customStatus: defineModal(() => {
    return import('./components/CustomStatusModal').then((module) => module.CustomStatusModal);
  }),

  nickname: defineModal(() => import('./components/NicknameModal').then((module) => module.NicknameModal)),

  friendNickname: defineModal(() => {
    return import('./components/FriendNicknameModal').then((module) => module.FriendNicknameModal);
  }),

  removeFriend: defineConfirm(({ user }: { user: Person }) => ({
    title: `Remove '${user.username}'`,
    subtitle: (
      <>
        Are you sure you want to remove <strong>{user.username}</strong> from your friends?
      </>
    ),
    confirmText: 'Remove Friend',
    onConfirm: () => removeFriend(user.id),
  })),

  messageStranger: defineConfirm(({ onConfirm }: { onConfirm: () => unknown }) => ({
    title: 'Are you sure you know this person?',
    subtitle:
      "They're not on your friends list. Click 'Confirm' below if you're sure you want to speak to them in a DM.",
    confirmText: 'Confirm',
    variant: 'primary',
    onConfirm,
  })),

  acceptStranger: defineConfirm(({ user }: { user: Person }) => ({
    title: 'Accept friend request?',
    subtitle:
      "This may be someone you don't know. You don't share any mutual friends or small mutual servers with them.",
    confirmText: 'Accept',
    variant: 'primary',
    onConfirm: () => acceptStranger(user.id),
  })),

  block: defineModal(() => import('./components/RestrictUserModal').then((module) => module.BlockModal)),
  ignore: defineModal(() => import('./components/RestrictUserModal').then((module) => module.IgnoreModal)),

  blockAndReport: defineModal(() => {
    return import('./components/BlockAndReportModal').then((module) => module.BlockAndReportModal);
  }),

  /** Open it with `openReport`, which gets the menu first. */
  report: defineModal(() => import('./components/report/ReportModal').then((module) => module.ReportModal)),

  turnOffDms: defineModal(() => import('./components/TurnOffDmsModal').then((module) => module.TurnOffDmsModal)),

  friendsInServer: defineModal(() => {
    return import('./components/FriendsInServerModal').then((module) => module.FriendsInServerModal);
  }),

  verifyDevice: defineModal(() => import('./components/VerifyDeviceModal').then((module) => module.VerifyDeviceModal)),
};
