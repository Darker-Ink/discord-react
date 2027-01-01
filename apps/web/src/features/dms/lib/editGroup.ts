import { defineModal } from '@/features/modals';

export const EDIT_GROUP_KEY = 'edit-group';

export const editGroup = defineModal(
  () => import('@/features/dms/components/EditGroupModal').then((module) => module.EditGroupModal),
  { modalKey: EDIT_GROUP_KEY },
);
