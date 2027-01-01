import { getBadgeChanges, getBadgeId, hasBadgeChanges, readBadgeDraft } from '@core/badges';
import { HOUR, ME, MINUTE, Routes, type BadgeId } from '@core/constants';
import { hasNitroFeature } from '@core/lib';
import type { Badge, BadgeDraft, Profile } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';
import type { createUserActions } from './users';

/** Profiles and the list of badges can differ for longer than a moment, so it isn't compared more often. */
const COMPARE_INTERVAL = 10 * MINUTE;

/** Badges without levels come without the list of them. */
type RawBadge = Omit<Badge, 'tiers'> & Partial<Pick<Badge, 'tiers'>>;

const toBadge = (badge: RawBadge): Badge => ({ ...badge, tiers: badge.tiers ?? [] });

/** Discord's own badges: what there is, who has which, and the order on one's profile. */
export const createBadgeActions = (
  context: ActionContext,
  { loadProfile }: Pick<ReturnType<typeof createUserActions>, 'loadProfile'>,
) => {
  const { rest, dispatcher, stores } = context;

  /** When a list was last loaded because a profile had other badges. */
  const compared = new Map<string, number>();

  /** When the user looked at a badge. Answers that were asked for before don't know about it. */
  const seen = new Map<BadgeId, number>();

  const getOwnId = () => stores.currentUser.getState().user?.id ?? '';
  const getPathId = (userId: string) => (userId === getOwnId() ? ME : userId);
  const getLoaded = (userId: string) => stores.badges.getState().badges[userId];

  const markSeen = (userId: string, badges: Badge[], askedAt: number) => {
    return userId === getOwnId()
      ? badges.map((badge) => {
          return (seen.get(badge.badge_id) ?? 0) > askedAt ? { ...badge, has_updates: false } : badge;
        })
      : badges;
  };

  const load = createLoader<Badge[]>(context, {
    maxAge: HOUR,
    get: getLoaded,
    set: (userId, badges) => dispatcher.dispatch('BADGES_CHANGE', { userId, badges }),

    request: async (userId) => {
      const askedAt = Date.now();
      const { badges } = await rest.get<{ badges: RawBadge[] }>(Routes.users.badges(getPathId(userId)));

      return markSeen(userId, badges.map(toBadge), askedAt);
    },
  });

  /** Never rejects. Without an answer, what's known stays. */
  const loadOne = async (userId: string, badgeId: BadgeId, withProgress = true) => {
    const askedAt = Date.now();

    const badge = await rest
      .get<RawBadge>(Routes.users.badge(getPathId(userId), badgeId), {
        query: { with_progress: withProgress ? undefined : false },
      })
      .catch(() => null);

    if (badge) {
      dispatcher.dispatch('BADGE_LOADED', { userId, badge: markSeen(userId, [toBadge(badge)], askedAt)[0] });
    }
  };

  /** Loads a list again when the profile shows that it's old. Discord only tells about the user's own badges. */
  const compare = (userId: string, { badges = [] }: Profile) => {
    const { value, loadedAt } = getLoaded(userId) ?? {};

    if (!value || !loadedAt || Date.now() - (compared.get(userId) ?? 0) < COMPARE_INTERVAL) {
      return;
    }

    const count = badges.filter(({ id }) => getBadgeId(id) !== undefined).length;

    if (count !== value.filter(({ owned, hidden }) => owned && !hidden).length) {
      compared.set(userId, Date.now());
      void load(userId, { force: true });
    }
  };

  dispatcher.subscribe('PROFILE_LOADED', ({ userId, profile }) => compare(userId, profile));
  dispatcher.subscribe('USER_BADGE_STATE_UPDATE', ({ badge_id: badgeId }) => void loadOne(getOwnId(), badgeId));

  dispatcher.subscribe('LOGOUT', () => {
    compared.clear();
    seen.clear();
  });

  const getSaved = () => readBadgeDraft(getLoaded(getOwnId())?.value ?? []);

  return {
    /** Gets all badges and which of them someone has. Once an hour is enough. It never rejects. */
    load: (userId: string = getOwnId()) => load(userId),

    /** Gets one badge anew, for its card. `withProgress` is for the user's own. */
    loadOne,

    /** Tells Discord that the user looked at what's new about a badge. */
    markSeen: async (badgeId: BadgeId) => {
      const userId = getOwnId();

      await rest.post(Routes.me.ackBadge(badgeId), { waitsForRateLimits: true });
      seen.set(badgeId, Date.now());
      dispatcher.dispatch('BADGE_SEEN', { userId, badgeId });
      await loadOne(userId, badgeId);
    },

    /** Changes the draft of the user's own badges, with `moveBadge` or `setBadgeHidden`. `load` has to be done before. */
    edit: (change: (draft: BadgeDraft) => BadgeDraft) => {
      const saved = getSaved();
      const draft = change(stores.badges.getState().draft ?? saved);

      dispatcher.dispatch('BADGE_DRAFT_CHANGE', { draft: hasBadgeChanges(draft, saved) ? draft : null });
    },

    discard: () => dispatcher.dispatch('BADGE_DRAFT_CHANGE', { draft: null }),

    /** Rejects when Discord doesn't take it. The draft stays then. */
    save: async () => {
      const { draft } = stores.badges.getState();
      const userId = getOwnId();

      if (!draft) {
        return;
      }

      dispatcher.dispatch('BADGE_SAVING_CHANGE', { isSaving: true });

      try {
        const { display_order: order, ...changes } = getBadgeChanges(draft, getSaved());
        const canReorder = hasNitroFeature(stores.currentUser.getState().user, 'profileCustomization');

        // Hiding one changes the order too, and without Nitro Discord only takes the hidden ones.
        await rest.patch(Routes.me.badgeSettings, {
          body: { ...changes, display_order: canReorder ? order : undefined },
        });

        dispatcher.dispatch('PROFILE_OUTDATED', { userId });
        await Promise.all([loadProfile(userId), load(userId, { force: true })]);
        dispatcher.dispatch('BADGE_DRAFT_CHANGE', { draft: null });
      } finally {
        dispatcher.dispatch('BADGE_SAVING_CHANGE', { isSaving: false });
      }
    },
  };
};
