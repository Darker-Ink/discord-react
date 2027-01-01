import type { BadgeId } from '@discord/core';
import { defineModal } from '@/features/modals';

const MODAL_KEY = 'badge-directory';

const directoryModal = defineModal(
  () =>
    import('@/features/badges/components/directory/BadgeDirectoryModal').then((module) => module.BadgeDirectoryModal),
  { modalKey: MODAL_KEY },
);

export interface BadgeDirectoryOptions {
  /** The user's own badges when it's missing. */
  userId?: string;

  /** The badge to start with. */
  badgeId?: BadgeId;
}

/** Everything about Discord's badges: what someone has, and for the user also what they can still get. */
export const openBadgeDirectory = (options: BadgeDirectoryOptions = {}) => void directoryModal.open(options);
