import { defineModal } from '@/features/modals';

export const giftModals = {
  accept: defineModal(() => import('./components/accept/AcceptGiftModal').then((module) => module.AcceptGiftModal)),
};
