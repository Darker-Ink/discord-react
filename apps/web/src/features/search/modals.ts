import { defineModal } from '@/features/modals';

export const searchModals = {
  filters: defineModal(() => import('./components/FiltersModal').then((module) => module.FiltersModal)),
};
