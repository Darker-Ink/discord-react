import { defineModal } from '@/features/modals';
import { confirmNewGroup } from './lib/confirmNewGroup';
import { editGroup } from './lib/editGroup';

export const dmModals = {
  confirmNewGroup,
  editGroup,
  addToGroup: defineModal(() => import('./components/AddToGroupModal').then((module) => module.AddToGroupModal)),
  leaveGroup: defineModal(() => import('./components/LeaveGroupModal').then((module) => module.LeaveGroupModal)),

  cleanUpGroups: defineModal(() =>
    import('./components/CleanUpGroupsModal').then((module) => module.CleanUpGroupsModal),
  ),

  otherRequests: defineModal(() =>
    import('./components/OtherRequestsModal').then((module) => module.OtherRequestsModal),
  ),
};
