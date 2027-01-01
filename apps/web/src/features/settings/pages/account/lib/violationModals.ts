import { defineModal } from '@/features/modals';

/** What someone did, what Discord did about it, and what they can do now. */
export const violationDetails = defineModal(() =>
  import('@/features/settings/pages/account/components/violation/ViolationModal').then(
    (module) => module.ViolationModal,
  ),
);

/** Asks Discord to look at it again. */
export const reviewRequest = defineModal(() =>
  import('@/features/settings/pages/account/components/violation/ReviewModal').then((module) => module.ReviewModal),
);
