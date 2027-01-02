import { defineModal } from '@/features/modals';

export const discoveryModals = {
  joinHub: defineModal(() => import('./components/join-hub/JoinHubModal').then((module) => module.JoinHubModal)),
};
