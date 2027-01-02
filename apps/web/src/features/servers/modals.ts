import { defineModal } from '@/features/modals';

export const serverModals = {
  picker: defineModal(() => import('./components/ServerModal').then((module) => module.ServerModal), {
    modalKey: 'server-picker',
  }),
};
