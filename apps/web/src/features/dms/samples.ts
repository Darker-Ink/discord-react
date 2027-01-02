import { sampleGuild, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { client } from '@/shared/lib/client';
import type { GroupSummary } from './lib/groups';
import type { Recipient } from './lib/recipients';
import { dmModals } from './modals';

const { nelly, phibi, cap, graggle, locke } = sampleUsers;

const friends: Recipient[] = [
  { ...nelly, status: 'online' },
  { ...phibi, status: 'idle' },
  { ...cap, status: 'dnd' },
  graggle,
];

const people = { friends, serverMembers: [{ ...locke, mutualGuilds: [sampleGuild] }] };

const group: GroupSummary = { id: '1300000000000000000', name: 'Soup Club', recipients: [nelly, phibi] };
const cakeClub: GroupSummary = { id: '1310000000000000000', name: 'Cake Club', recipients: [cap, nelly] };

const strangerDM = { id: '700', recipients: [nelly], isGroup: false };

const friendActions = {
  onSendRequest: (username: string) => void client.relationships.addByUsername(username, { location: 'Group DM' }),
  onAddFriends: () => console.info('Add friends'),
};

const fullGroup: GroupSummary = {
  ...group,
  id: '1320000000000000000',
  recipients: Array.from({ length: 9 }, (_, index) => ({ ...cap, id: `138000000000000000${index}` })),
};

/** In the order that Discord puts them in, which goes by the ids. */
const inactiveGroups: GroupSummary[] = [
  { id: '900000000000000000', recipients: [cap, nelly] },
  { id: '910000000000000000', name: 'Trip to the sea', recipients: [phibi, nelly, cap, graggle, locke] },
  { id: '920000000000000000', recipients: [locke, graggle] },
];

export const samples: ModalSamples = {
  title: 'Direct messages',
  modals: {
    'New message': () => dmModals.addToGroup.open({ ...people, groups: [cakeClub] }),

    'Looking for server members': () => dmModals.addToGroup.open({ ...people, isSearching: true }),
    'New message without servers': () => dmModals.addToGroup.open({ friends }),
    'New message without friends': () => dmModals.addFriendsFirst.open(friendActions),

    'Add to DM with a stranger': () => {
      return dmModals.addFriendsFirst.open({ ...friendActions, conversation: strangerDM });
    },

    'Add to DM after a friend request': () => {
      return dmModals.addFriendsFirst.open({ ...friendActions, conversation: strangerDM, hasSentRequest: true });
    },

    'Add to DM': () =>
      dmModals.addToGroup.open({
        ...people,
        groups: [cakeClub],
        conversation: { id: '700', recipients: [nelly], isGroup: false },
      }),

    'Add to group': () => dmModals.addToGroup.open({ ...people, conversation: { ...group, isGroup: true } }),
    'Group is full': () => dmModals.addToGroup.open({ ...people, conversation: { ...fullGroup, isGroup: true } }),

    'Confirm new group': () =>
      dmModals.confirmNewGroup.open({ groups: [cakeClub], onConfirm: () => {}, onOpenGroup: console.info }),

    'Edit group': () => dmModals.editGroup.open({ group }),
    'Leave group': () => dmModals.leaveGroup.open({ group }),
    
'Blocked in a group': () =>
      dmModals.blockedInGroup.open({
        blockedIds: [nelly.id, phibi.id],
        ignoredIds: [],
        onLeave: () => {},
      }),

    'Stolen account': () => dmModals.stolenAccount.open({ onMute: () => {} }),
    'Clean up groups': () => dmModals.cleanUpGroups.open({ groups: inactiveGroups }),
    'Clean up groups, nothing to do': () => dmModals.cleanUpGroups.open({ groups: [] }),
  },
};
