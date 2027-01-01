import { defineModal } from '@/features/modals';

/** Everything that the user can still add to their profile. */
export const addWidgetModal = defineModal(() => {
  return import('@/features/profile-widgets/components/options/AddWidgetModal').then((module) => module.AddWidgetModal);
});

export const removeWidgetModal = defineModal(() => {
  return import('@/features/profile-widgets/components/board/RemoveWidgetModal').then(
    (module) => module.RemoveWidgetModal,
  );
});
