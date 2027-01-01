import type { BadgeId } from '@core/constants';
import type { Loadable } from '@core/lib';
import type { Badge, BadgeDraft } from '@core/types';
import { createEventStore } from './createEventStore';

export interface BadgesState {
  /** By user. Everything that Discord has, in the order of their profile, with what they own. */
  badges: Record<string, Loadable<Badge[]>>;

  /** The user's own badges while they change them. Null when they don't. */
  draft: BadgeDraft | null;

  isSaving: boolean;
}

const EMPTY: BadgesState = { badges: {}, draft: null, isSaving: false };

const ownsSame = (a: Badge | undefined, b: Badge) => {
  return a?.owned === b.owned && a.current_tier === b.current_tier && a.obtained_at === b.obtained_at;
};

/** The short answer for one badge leaves these out. */
const merge = (known: Badge | undefined, badge: Badge): Badge => ({
  ...badge,
  progress: badge.progress ?? known?.progress,
  info_label: badge.info_label ?? known?.info_label,
  stats: badge.stats ?? known?.stats,
});

const replace = (badges: Badge[], badgeId: BadgeId, update: (badge: Badge) => Badge) => {
  return badges.map((badge) => (badge.badge_id === badgeId ? update(badge) : badge));
};

/** `badges.load` and `badges.loadOne` fill it. */
export const createBadgesStore = createEventStore<BadgesState>({
  initialState: EMPTY,
  handlers: {
    BADGES_CHANGE: ({ badges }, { userId, badges: loaded }) => ({ badges: { ...badges, [userId]: loaded } }),

    BADGE_LOADED: ({ badges }, { userId, badge }) => {
      const loadable = badges[userId] ?? { isLoading: false };
      const list = loadable.value ?? [];
      const known = list.find(({ badge_id: id }) => id === badge.badge_id);
      const merged = merge(known, badge);

      return {
        badges: {
          ...badges,

          // With a badge more or less, the order may be another one too. A list with only one badge is never complete.
          [userId]: {
            ...loadable,
            value: known ? replace(list, badge.badge_id, () => merged) : [...list, merged],
            loadedAt: ownsSame(known, badge) ? loadable.loadedAt : 0,
          },
        },
      };
    },

    BADGE_SEEN: ({ badges }, { userId, badgeId }) => {
      const loadable = badges[userId];

      if (!loadable?.value) {
        return {};
      }

      const value = replace(loadable.value, badgeId, (badge) => ({
        ...badge,
        has_updates: false,
        previous_acked_tier: null,
      }));

      return { badges: { ...badges, [userId]: { ...loadable, value } } };
    },

    BADGE_DRAFT_CHANGE: (_state, { draft }) => ({ draft }),
    BADGE_SAVING_CHANGE: (_state, { isSaving }) => ({ isSaving }),
    LOGOUT: () => EMPTY,
  },
});
