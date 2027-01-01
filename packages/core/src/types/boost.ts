import type { APIEntitlement, APIUser } from 'discord-api-types/v10';
import type { PremiumFeatures } from './guild';

/** A boost that someone gave a server. */
export interface AppliedBoost {
  id: string;
  guild_id: string;
  user_id: string;
  user?: APIUser;
  ended?: boolean;

  /** Only when it's known to end. */
  ends_at?: string | null;
}

/** A boost that the user has, in a server or not. */
export interface BoostSlot {
  id: string;
  subscription_id: string;

  /** Where it's used. */
  premium_guild_subscription: AppliedBoost | null;

  /** It's gone when the month that's paid for is over. */
  canceled: boolean;

  /** Until then it can't be used anywhere else. */
  cooldown_ends_at: string | null;
}

interface PowerupBase {
  skuId: string;
  title: string;

  /** How many boosts it takes. */
  cost: number;

  /** What has to be on first. */
  dependencies: string[];

  staticImageUrl?: string;
  animatedImageUrl?: string;

  /** How long it can't be turned off again. */
  cooldownDays?: number;
}

export interface LevelPowerup extends PowerupBase {
  type: 'level';

  /** What it adds to the level before it. */
  features: PremiumFeatures;

  /** With the levels before it. */
  slots: { emojis: number; stickers: number; sounds: number };
}

export interface PerkPowerup extends PowerupBase {
  type: 'perk';
  description: string;
}

/** What a server can get for its boosts: a whole level, or one perk. */
export type Powerup = LevelPowerup | PerkPowerup;

/** What makes a listing of the store one of the things that a server gets for boosts. */
export interface PowerupMetadata {
  boost_price: number;
  guild_features?: PremiumFeatures | null;
  static_image_url?: string;
  animated_image_url?: string;
}

/** How the store describes a powerup. */
export interface PowerupListing {
  id: string;
  summary: string;
  description?: string | null;

  sku: {
    id: string;
    dependent_sku_id?: string | null;
    powerup_metadata?: PowerupMetadata | null;
  };

  powerup_metadata?: {
    category_type?: string;
    static_image_url?: string;
    animated_image_url?: string;
    deactivation_cooldown_period_days?: number | null;
  } | null;
}

/** Something that a server has for its boosts. With `ends_at` it's about to lose it. */
export interface GuildEntitlement extends Omit<APIEntitlement, 'ends_at'> {
  ends_at?: string | null;

  sku?: {
    powerup_metadata?: PowerupMetadata | null;
    tenant_metadata?: { guild_monetization?: { game_server?: { boost_price?: number } } } | null;
  };
}
