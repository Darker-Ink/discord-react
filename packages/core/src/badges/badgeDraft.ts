import type { BadgeId } from '@core/constants';
import { moveItem } from '@core/lib';
import type { Badge, BadgeDraft } from '@core/types';
import { groupOwnBadges } from './badgeReaders';

const getIds = (badges: Badge[]) => badges.map(({ badge_id: id }) => id);

/** How the user's badges are saved now. */
export const readBadgeDraft = (badges: Badge[]): BadgeDraft => {
  const { shown, hidden } = groupOwnBadges(badges);

  return { order: getIds(shown), hidden: getIds(hidden) };
};

const isSameOrder = (a: BadgeId[], b: BadgeId[]) => a.length === b.length && a.every((id, index) => id === b[index]);

const isSameSet = (a: BadgeId[], b: BadgeId[]) => a.length === b.length && a.every((id) => b.includes(id));

/** What Discord has to know of a draft. Empty when it's like what is saved. */
export const getBadgeChanges = (draft: BadgeDraft, saved: BadgeDraft) => ({
  ...(!isSameOrder(draft.order, saved.order) && { display_order: draft.order }),
  ...(!isSameSet(draft.hidden, saved.hidden) && { hidden_badges: draft.hidden }),
});

export const hasBadgeChanges = (draft: BadgeDraft, saved: BadgeDraft) => {
  return Object.keys(getBadgeChanges(draft, saved)).length > 0;
};

export const moveBadge = ({ order, hidden }: BadgeDraft, from: number, to: number): BadgeDraft => ({
  order: moveItem(order, from, to),
  hidden,
});

/** Badges that show again are the last ones. */
export const setBadgeHidden = ({ order, hidden }: BadgeDraft, badgeId: BadgeId, isHidden: boolean): BadgeDraft => {
  const others = order.filter((id) => id !== badgeId);
  const hiddenOthers = hidden.filter((id) => id !== badgeId);

  return isHidden
    ? { order: others, hidden: [...hiddenOthers, badgeId] }
    : { order: [...others, badgeId], hidden: hiddenOthers };
};
