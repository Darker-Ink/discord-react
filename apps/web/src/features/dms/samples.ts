import { sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import type { GroupSummary } from './lib/groups';
import { dmModals } from './modals';

const { nelly, phibi, cap, graggle, locke } = sampleUsers;
const friends = [nelly, phibi, cap, graggle, locke];

const group: GroupSummary = { id: '1300000000000000000', name: 'Soup Club', recipients: [nelly, phibi] };

const inactiveGroups: GroupSummary[] = [
  { id: '900000000000000000', recipients: [nelly, cap] },
  { id: '910000000000000000', name: 'Trip to the sea', recipients: friends },
  { id: '920000000000000000', recipients: [locke, graggle] },
];

export const samples: ModalSamples = {
  title: 'Direct messages',
  modals: {
    'New message': () => dmModals.addToGroup.open({ friends, groups: [{ ...group, recipients: [cap, nelly] }] }),

    'Add to DM': () =>
      dmModals.addToGroup.open({ friends, conversation: { id: '1', recipients: [nelly], isGroup: false } }),

    'Add to group': () => dmModals.addToGroup.open({ friends, conversation: { ...group, isGroup: true } }),

    'Group is full': () => dmModals.addToGroup.open({ friends, conversation: { ...group, isGroup: true }, limit: 3 }),

    'Confirm new group': () =>
      dmModals.confirmNewGroup.open({ groups: [group], onConfirm: () => {}, onOpenGroup: console.info }),

    'Edit group': () => dmModals.editGroup.open({ group }),
    'Leave group': () => dmModals.leaveGroup.open({ group }),
    'Clean up groups': () => dmModals.cleanUpGroups.open({ groups: inactiveGroups }),
    'Clean up groups, nothing to do': () => dmModals.cleanUpGroups.open({ groups: [] }),

    'Other requests': () =>
      dmModals.otherRequests.open({
        requests: [
          { user: locke, isIgnored: false },
          { user: cap, isIgnored: true },
        ],
      }),
  },
};
