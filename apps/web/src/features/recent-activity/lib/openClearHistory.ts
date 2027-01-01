import { defineModal } from '@/features/modals';

/** Asks before Discord forgets a game, show or artist that the user's activity has. */
export const clearHistoryModal = defineModal(() => {
  return import('@/features/recent-activity/components/ClearHistoryModal').then((module) => module.ClearHistoryModal);
});
