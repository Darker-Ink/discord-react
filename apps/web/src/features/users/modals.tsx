import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm, defineModal, type AlertContent } from '@/features/modals';
import type { Person } from '@/shared/lib/names';
import { removeFriend } from './lib/actions';

export const userModals = {
  profile: defineModal(() => import('./components/ProfileModal').then((module) => module.ProfileModal)),

  shareProfile: defineModal(() => {
    return import('./components/ShareProfileModal').then((module) => module.ShareProfileModal);
  }),

  customStatus: defineModal(() => {
    return import('./components/CustomStatusModal').then((module) => module.CustomStatusModal);
  }),

  /** Open it with `openCustomStatus`. */
  ownCustomStatus: defineModal(() => {
    return import('./components/OwnCustomStatusModal').then((module) => module.OwnCustomStatusModal);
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

  messageStranger: defineModal(() => {
    return import('./components/StrangerModal').then((module) => module.MessageStrangerModal);
  }),

  acceptStranger: defineModal(() => {
    return import('./components/StrangerModal').then((module) => module.AcceptStrangerModal);
  }),

  relationshipFailed: defineAlert((content: AlertContent) => content),

  block: defineModal(() => import('./components/RestrictUserModal').then((module) => module.BlockModal)),
  ignore: defineModal(() => import('./components/RestrictUserModal').then((module) => module.IgnoreModal)),

  blockAndReport: defineModal(() => {
    return import('./components/BlockAndReportModal').then((module) => module.BlockAndReportModal);
  }),

  /** Open it with `openReport`, which gets the menu first. */
  report: defineModal(() => import('./components/report/ReportModal').then((module) => module.ReportModal)),

  turnOffDms: defineModal(() => import('./components/TurnOffDmsModal').then((module) => module.TurnOffDmsModal)),

  verifyDevice: defineModal(() => import('./components/VerifyDeviceModal').then((module) => module.VerifyDeviceModal)),
};
