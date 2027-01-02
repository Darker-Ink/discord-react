import { defineModal } from '@/features/modals';

export const twoWayLinkModals = {
  /** Connects an account on a platform whose app gets access to Discord too. */
  link: defineModal(() => import('./components/TwoWayLinkModal').then((module) => module.TwoWayLinkModal)),
};
