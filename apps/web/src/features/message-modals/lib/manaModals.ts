import { openMediaViewer, type OpenMediaViewerOptions } from 'discord-mana';
import { defineModal, type ModalOpener } from '@/features/modals';

const mediaViewer: ModalOpener<OpenMediaViewerOptions> = {
  open: async (props) => openMediaViewer(props),
};

/** What they look like comes from discord-mana. */
export const manaModals = {
  mediaViewer,

  /** On top of what's open, like the form that this one is the answer to. */
  appForm: defineModal(
    () => import('@/features/message-modals/components/AppFormModal').then((module) => module.AppFormModal),
    { stackNextByDefault: true },
  ),
};
