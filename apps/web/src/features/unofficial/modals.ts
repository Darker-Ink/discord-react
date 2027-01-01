import { defineModal } from '@/features/modals';

export const unofficialModals = {
  // Only its buttons close it. With a key, so that it's never there twice.
  notice: defineModal(() => import('./components/UnofficialNotice').then((module) => module.UnofficialNotice), {
    modalKey: 'unofficial-notice',
    dismissable: false,
  }),
};
