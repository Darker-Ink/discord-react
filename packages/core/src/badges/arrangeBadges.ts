import type { Badge, BadgeDraft, ProfileBadge } from '@core/types';
import { getBadgeId, isFixedBadge } from './badgeIds';

/** Puts items in the order of a draft. What the draft doesn't know stays in front. */
const sortByDraft = <Item>(items: Item[], order: BadgeDraft['order'], getId: (item: Item) => number | undefined) => {
  const getPlace = (item: Item) => order.findIndex((id) => id === getId(item));

  return items.toSorted((a, b) => getPlace(a) - getPlace(b));
};

/** The user's list of badges as it would be with a draft. */
export const applyBadgeDraft = (badges: Badge[], { order, hidden }: BadgeDraft): Badge[] => {
  const changed = badges.map((badge) => {
    return badge.owned && !isFixedBadge(badge.badge_id) ? { ...badge, hidden: hidden.includes(badge.badge_id) } : badge;
  });

  return sortByDraft(changed, order, ({ badge_id: id, owned }) => (owned && !isFixedBadge(id) ? id : undefined));
};

const toProfileBadge = ({ badge_id: id, name, simple_icon_raster_url: icon = '' }: Badge): ProfileBadge => ({
  id: String(id),
  description: name,
  icon: '',
  iconUrl: icon,
});

/**
 * The badges of the user's profile as they would be with a draft, for the preview. Profiles don't have the hidden ones,
 * so those that show again come from the list of badges.
 */
export const previewProfileBadges = (profileBadges: ProfileBadge[], badges: Badge[], draft: BadgeDraft) => {
  const known = new Set(profileBadges.map(({ id }) => getBadgeId(id)));
  const shown = profileBadges.filter(({ id }) => !draft.hidden.some((hidden) => hidden === getBadgeId(id)));

  const returned = badges.filter(({ badge_id: id, owned }) => {
    return owned && !known.has(id) && draft.order.includes(id);
  });

  const idOf = new Map([
    ...shown.map((badge) => [badge, getBadgeId(badge.id)] as const),
    ...returned.map((badge) => [toProfileBadge(badge), badge.badge_id] as const),
  ]);

  return sortByDraft([...idOf.keys()], draft.order, (badge) => idOf.get(badge));
};
