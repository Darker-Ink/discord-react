import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm, defineModal } from '@/features/modals';
import type { Person } from '@/shared/lib/names';
import { TransferPreview } from './components/TransferPreview';
import { client } from '@/shared/lib/client';

interface GroupTransfer {
  channelId: string;
  owner: Person;
  newOwner: Person;
}

export const inviteModals = {
  invitePeople: defineModal(() => import('./components/InvitePeopleModal').then((module) => module.InvitePeopleModal)),

  acceptInvite: defineModal(() => {
    return import('./components/AcceptInviteModal/AcceptInviteModal').then((module) => module.AcceptInviteModal);
  }),

  /** `isTemporary` is for when Discord couldn't be asked. */
  invalidInvite: defineAlert(({ isTemporary }: { isTemporary: boolean }) => ({
    role: 'dialog',
    isButtonFocused: false,
    title: intl.string(isTemporary ? t.INVITE_MODAL_ERROR_TITLE : t.INVITE_MODAL_ERROR_INVALID_TITLE),
    subtitle: intl.string(isTemporary ? t.ERROR_OCCURRED_TRY_AGAIN : t.INVITE_MODAL_ERROR_INVALID_BODY),
    buttonText: intl.string(t.INVITE_MODAL_ERROR_BUTTON_TEXT),
  })),

  inviteList: defineModal(() => import('./components/InviteListModal').then((module) => module.InviteListModal)),

  permissionRequired: defineAlert(() => ({
    title: intl.string(t.INVITE_PERMISSION_MODAL_TITLE),
    subtitle: intl.string(t.INVITE_PERMISSION_MODAL_TEXT),
    buttonText: intl.string(t.GOT_IT),
  })),

  transferGroup: defineConfirm(({ channelId, owner, newOwner }: GroupTransfer) => ({
    title: intl.string(t.TRANSFER_GROUP_OWNERSHIP),
    children: <TransferPreview from={owner} to={newOwner} />,
    confirmText: intl.string(t.CONFIRM),
    onConfirm: () => client.privateChannels.transferOwnership(channelId, newOwner.id),
  })),
};
