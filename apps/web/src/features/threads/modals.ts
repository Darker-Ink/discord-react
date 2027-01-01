import { defineModal } from '@/features/modals';

export const threadModals = {
  /** All threads of a channel, like the popout of the button above it. */
  browser: defineModal(() => import('./components/ThreadBrowserModal').then((module) => module.ThreadBrowserModal)),

  /** All threads of a server that aren't archived. */
  active: defineModal(() => import('./components/ActiveThreadsModal').then((module) => module.ActiveThreadsModal)),
};
