import { defineModal } from '@/features/modals';

/** After the user changed who sees their profile. */
export const shareActivityToo = defineModal(() =>
  import('@/features/settings/pages/data-and-privacy/components/ShareActivityTooModal').then(
    (module) => module.ShareActivityTooModal,
  ),
);
