import { defineModal } from '@/features/modals';

export const confirmNewGroup = defineModal(() =>
  import('@/features/dms/components/ConfirmNewGroupModal').then((module) => module.ConfirmNewGroupModal),
);
