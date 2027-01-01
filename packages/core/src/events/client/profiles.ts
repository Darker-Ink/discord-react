import type { BadgeId } from '@core/constants';
import type { Loadable } from '@core/lib';
import type { SuggestedGames } from '@core/stores';
import type {
  CollectibleProduct,
  CollectiblePurchase,
  ApplicationIdentity,
  ApplicationWidgetConfig,
  Badge,
  BadgeDraft,
  Profile,
  ProfileMetadata,
  ProfileWidget,
  RecentActivityEntry,
  Wishlist,
} from '@core/types';
import type { APIApplication } from 'discord-api-types/v10';

/** They're without a server when the profile wasn't opened in one. */
export interface ProfileClientEvents {
  COLLECTIBLE_PRODUCT_CHANGE: { skuId: string; product: Loadable<CollectibleProduct> };
  COLLECTIBLE_PURCHASES_CHANGE: { purchases: Loadable<CollectiblePurchase[]> };

  PROFILE_LOADED: { userId: string; guildId: string | null; profile: Profile };

  /** `status` is 0 when Discord couldn't be reached. */
  PROFILE_LOAD_FAILED: { userId: string; guildId: string | null; status: number };

  /** The user changed their own profile, or how it is in one server. */
  PROFILE_UPDATED: { userId: string; guildId: string | null; metadata: ProfileMetadata };

  /** Parts of a profile that are the same in every server. */
  PROFILE_FIELDS_CHANGE: { userId: string; fields: Partial<Profile> };

  /** Something about it changed that Discord doesn't tell. It's loaded again the next time it's needed. */
  PROFILE_OUTDATED: { userId: string };

  /** `saved` is what the widgets were before. Without a draft, nothing is being edited. */
  WIDGET_DRAFT_CHANGE: { draft: ProfileWidget[] | null; saved?: ProfileWidget[] };

  WIDGET_SAVING_CHANGE: { isSaving: boolean };
  SUGGESTED_GAMES_CHANGE: { suggestions: Loadable<SuggestedGames> };
  WIDGET_CONFIGS_CHANGE: { applicationId: string; configs: Loadable<ApplicationWidgetConfig[]> };

  /** The apps whose widgets Discord offers to everyone. `configs` has how those look, by app. */
  FEATURED_WIDGETS_CHANGE: {
    featured: Loadable<string[]>;
    configs?: Record<string, ApplicationWidgetConfig[]>;
  };

  /** Apps that have a widget, for their names and icons. */
  WIDGET_APPLICATIONS_LOADED: { applications: APIApplication[] };

  BADGES_CHANGE: { userId: string; badges: Loadable<Badge[]> };
  BADGE_LOADED: { userId: string; badge: Badge };
  BADGE_SEEN: { userId: string; badgeId: BadgeId };
  BADGE_DRAFT_CHANGE: { draft: BadgeDraft | null };
  BADGE_SAVING_CHANGE: { isSaving: boolean };

  WISHLIST_CHANGE: { wishlistId: string; wishlist: Loadable<Wishlist> };
  RECENT_ACTIVITY_CHANGE: { userId: string; entries: Loadable<RecentActivityEntry[]> };
  APPLICATION_IDENTITIES_CHANGE: { userId: string; identities: Loadable<ApplicationIdentity[]> };
}
