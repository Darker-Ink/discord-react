import { defineModal } from '@/features/modals';
import { confirmNewGroup } from './lib/confirmNewGroup';
import { editGroup } from './lib/editGroup';

export const dmModals = {
  confirmNewGroup,
  editGroup,

  /** Open it with `openNewMessage` or `openAddPeople`. */
  conversation: defineModal(() => import('./components/ConversationModal').then((module) => module.ConversationModal)),

  addFriendsFirst: defineModal(() =>
    import('./components/AddFriendsFirstModal').then((module) => module.AddFriendsFirstModal),
  ),

  addToGroup: defineModal(() => import('./components/AddToGroupModal').then((module) => module.AddToGroupModal)),
  leaveGroup: defineModal(() => import('./components/LeaveGroupModal').then((module) => module.LeaveGroupModal)),

  cleanUpGroups: defineModal(() =>
    import('./components/CleanUpGroupsModal').then((module) => module.CleanUpGroupsModal),
  ),

  blockedInGroup: defineModal(() =>
    import('./components/BlockedInGroupModal').then((module) => module.BlockedInGroupModal),
  ),

  stolenAccount: defineModal(() =>
    import('./components/StolenAccountModal').then((module) => module.StolenAccountModal),
  ),
};
