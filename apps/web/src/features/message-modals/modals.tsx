import { defineModal } from '@/features/modals';
import { forwardModals } from './lib/forwardModals';
import { jumpModals } from './lib/jumpModals';
import { linkModals } from './lib/linkModals';
import { manaModals } from './lib/manaModals';
import { messageConfirms } from './lib/messageConfirms';
import { pinModals } from './lib/pinModals';
import { pollModals } from './lib/pollModals';
import { reactionModals } from './lib/reactionModals';
import { scheduleModals } from './lib/scheduleModals';
import { sendModals } from './lib/sendModals';
import { sensitiveMediaModals } from './lib/sensitiveMediaModals';
import { uploadModals } from './lib/uploadModals';

export const messageModals = {
  ...messageConfirms,
  ...pinModals,
  ...reactionModals,
  ...forwardModals,
  ...uploadModals,
  ...sendModals,
  ...pollModals,
  ...scheduleModals,
  ...linkModals,
  ...jumpModals,
  ...sensitiveMediaModals,
  ...manaModals,

  addToFavorites: defineModal(() =>
    import('./components/AddToFavoritesModal').then((module) => module.AddToFavoritesModal),
  ),

  searchFilters: defineModal(() =>
    import('./components/SearchFiltersModal').then((module) => module.SearchFiltersModal),
  ),

  /** For the system DM that Discord marks as urgent. */
  urgentMessage: defineModal(() =>
    import('./components/UrgentMessageModal').then((module) => module.UrgentMessageModal),
  ),
};
