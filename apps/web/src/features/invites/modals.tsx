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

  inviteList: defineModal(() => import('./components/InviteListModal').then((module) => module.InviteListModal)),

  permissionRequired: defineAlert(() => ({
    title: 'Invite permission required',
    subtitle: 'To add a friend to this server, ask someone with invite permissions for help.',
    buttonText: 'Got It',
  })),

  transferGroup: defineConfirm(({ channelId, owner, newOwner }: GroupTransfer) => ({
    title: 'Transfer Group Ownership',
    children: <TransferPreview from={owner} to={newOwner} />,
    confirmText: 'Confirm',
    onConfirm: () => client.privateChannels.transferOwnership(channelId, newOwner.id),
  })),
};
