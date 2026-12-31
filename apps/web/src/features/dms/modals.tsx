import { defineModal } from '@/features/modals';
import { confirmNewGroup } from './lib/confirmNewGroup';

export const dmModals = {
  confirmNewGroup,
  addToGroup: defineModal(() => import('./components/AddToGroupModal').then((module) => module.AddToGroupModal)),
  editGroup: defineModal(() => import('./components/EditGroupModal').then((module) => module.EditGroupModal)),
  leaveGroup: defineModal(() => import('./components/LeaveGroupModal').then((module) => module.LeaveGroupModal)),

  cleanUpGroups: defineModal(() =>
    import('./components/CleanUpGroupsModal').then((module) => module.CleanUpGroupsModal),
  ),

  otherRequests: defineModal(() =>
    import('./components/OtherRequestsModal').then((module) => module.OtherRequestsModal),
  ),
};
