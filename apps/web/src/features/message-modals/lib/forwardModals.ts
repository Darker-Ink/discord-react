import { defineModal } from '@/features/modals';

export const forwardModals = {
  forward: defineModal(() =>
    import('@/features/message-modals/components/ForwardModal').then((module) => module.ForwardModal),
  ),

  forwardFailed: defineModal(() =>
    import('@/features/message-modals/components/ForwardFailedModal').then((module) => module.ForwardFailedModal),
  ),
};
