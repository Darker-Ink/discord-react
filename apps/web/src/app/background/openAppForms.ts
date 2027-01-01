import { messageModals } from '@/features/message-modals';
import { client } from '@/shared/lib/client';

/** Apps can answer a command or a button with a form. */
export const startOpeningAppForms = () => {
  client.subscribe('INTERACTION_MODAL_CREATE', (form) => void messageModals.appForm.open({ form }));
};
