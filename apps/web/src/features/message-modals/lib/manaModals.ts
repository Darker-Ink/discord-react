import {
  openInteractionModal,
  openMediaViewer,
  renderMessageMarkdown,
  type OpenInteractionModalOptions,
  type OpenMediaViewerOptions,
} from 'discord-mana';
import type { ModalOpener } from '@/features/modals';

/** A form from an app. */
const interaction: ModalOpener<OpenInteractionModalOptions> = {
  open: async (props) => openInteractionModal({ renderMarkdown: renderMessageMarkdown, ...props }),
};

const mediaViewer: ModalOpener<OpenMediaViewerOptions> = {
  open: async (props) => openMediaViewer(props),
};

/** These come from discord-mana, so they only need the same way to open them. */
export const manaModals = { interaction, mediaViewer };
