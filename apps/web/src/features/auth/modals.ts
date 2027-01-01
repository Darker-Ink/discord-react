import { defineModal } from '@/features/modals';

export const authModals = {
  // With a key, so that pressing the shortcut again doesn't open a second one.
  tokenLogin: defineModal(() => import('./components/TokenLoginModal').then((module) => module.TokenLoginModal), {
    modalKey: 'token-login',
  }),
};
