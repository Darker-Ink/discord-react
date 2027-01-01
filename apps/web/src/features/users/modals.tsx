import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm, defineModal, type AlertContent } from '@/features/modals';
import type { Person } from '@/shared/lib/names';
import { removeFriend } from './lib/actions';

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
    title: intl.formatToPlainString(t.REMOVE_FRIEND_TITLE, { name: user.username }),
    subtitle: intl.format(t.REMOVE_FRIEND_CONFIRMATION, { name: user.username }),
    confirmText: intl.string(t.REMOVE_FRIEND),
    onConfirm: () => void removeFriend(user.id),
  })),

  messageStranger: defineConfirm(({ onConfirm }: { onConfirm: () => unknown }) => ({
    role: 'dialog',
    title: intl.string(t.MESSAGE_REQUEST_ACCEPT_CONFIRMATION_TITLE),
    subtitle: intl.string(t.MESSAGE_REQUEST_ACCEPT_CONFIRMATION_BODY),
    confirmText: intl.string(t.CONFIRM),
    variant: 'primary',
    onConfirm,
  })),

  acceptStranger: defineConfirm(({ onConfirm }: { onConfirm: () => void }) => ({
    role: 'dialog',
    title: intl.string(t.FRIEND_REQUEST_ACCEPT_CONFIRMATION_MODAL_HEADER),
    subtitle: intl.string(t.FRIEND_REQUEST_ACCEPT_CONFIRMATION_MODAL_BODY),
    confirmText: intl.string(t.ACCEPT),
    variant: 'primary',
    onConfirm,
  })),

  relationshipFailed: defineAlert((content: AlertContent) => content),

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
