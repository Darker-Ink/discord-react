import type { BadgeId, BadgeRarity } from '@core/constants';

/** A level of a badge, like each one of the Nitro badge. */
export interface BadgeTier {
  key: string;
  name?: string;
  description?: string;
  owned?: boolean;
  rarity?: BadgeRarity | null;

  /** What it takes, like "3 months". */
  milestone_text?: string | null;

  simple_icon_url?: string;
  simple_icon_raster_url?: string;
  complex_icon_static_url?: string;
  complex_icon_animated_url?: string;
  requirements?: { threshold?: number }[];
}

/** One of Discord's badges, and how someone stands with it. */
export interface Badge {
  badge_id: BadgeId;
  name: string;
  description?: string;
  owned: boolean;
  rarity?: BadgeRarity | null;

  /** It's owned, but not on the profile. */
  hidden?: boolean;

  /** People can still get it. */
  is_earnable?: boolean;

  /** From the first to the last. Empty when it has none. */
  tiers: BadgeTier[];

  current_tier?: string | null;
  next_tier?: string | null;
  obtained_at?: string | null;

  /** By the key of the tier. */
  tier_obtained_at?: Record<string, string> | null;

  /** For the next tier. Only the user sees their own. */
  progress?: {
    current: number;

    /** What the last level took. */
    floor?: number | null;

    threshold?: number | null;
    progress_helper_text?: string | null;
  }[];

  requirements?: { threshold?: number }[];
  stats?: { unit: string | number; value: number }[];

  /** Takes the place of the description, when there's more to say. */
  info_label?: string | null;

  /** It's new, or has a new tier that the user hasn't looked at. */
  has_updates?: boolean;

  /** The tier that the user looked at last. */
  previous_acked_tier?: string | null;

  simple_icon_url?: string;
  simple_icon_raster_url?: string;
  complex_icon_static_url?: string;
  complex_icon_animated_url?: string;
}

/** How the user wants their badges, before they save it. */
export interface BadgeDraft {
  /** The ones that show, in this order. */
  order: BadgeId[];

  hidden: BadgeId[];
}
