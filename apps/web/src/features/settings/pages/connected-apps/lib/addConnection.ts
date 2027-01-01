import { defineModal } from '@/features/modals';

const addConnectionModal = defineModal(() =>
  import('@/features/settings/pages/connected-apps/components/AddConnectionModal').then(
    (module) => module.AddConnectionModal,
  ),
);

export const openAddConnection = () => addConnectionModal.open();
