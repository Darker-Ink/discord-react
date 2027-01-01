import { defineModal } from '@/features/modals';

export const textFileModals = {
  wholeFile: defineModal(() => import('./components/TextFileModal').then((module) => module.TextFileModal)),
};
