import { defineModal } from '@/features/modals';

export const friendModals = {
  /** Requests that are probably spam, or from people the user ignores. */
  otherRequests: defineModal(() =>
    import('./components/OtherRequestsModal').then((module) => module.OtherRequestsModal),
  ),
};
