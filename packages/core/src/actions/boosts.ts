import { BOOST_LEVEL_LIMITS, DAY, HOUR, ME, Permissions, POWERUPS_APPLICATION_ID, Routes } from '@core/constants';
import type { AppliedBoost, BoostSlot, GuildEntitlement, Powerup, PowerupListing, PowerupMetadata } from '@core/types';
import type { ActionContext } from './context';
import { createLoader } from './createLoader';

const findListing = (listings: PowerupListing[], skuId: string | null | undefined) => {
  return skuId ? listings.find(({ sku }) => sku.id === skuId) : undefined;
};

/** The listing and the levels that have to be on before it. */
const getChain = (listings: PowerupListing[], listing: PowerupListing): PowerupListing[] => {
  const previous = findListing(listings, listing.sku.dependent_sku_id);

  return previous ? [listing, ...getChain(listings, previous)] : [listing];
};

const toPowerup = (listing: PowerupListing, listings: PowerupListing[]): Powerup | null => {
  const { sku, summary, description, powerup_metadata: shown } = listing;
  const metadata = sku.powerup_metadata;

  if (!metadata) {
    return null;
  }

  const base = {
    skuId: sku.id,
    title: summary,
    cost: metadata.boost_price,
    dependencies: sku.dependent_sku_id ? [sku.dependent_sku_id] : [],
    staticImageUrl: shown?.static_image_url ?? metadata.static_image_url,
    animatedImageUrl: shown?.animated_image_url ?? metadata.animated_image_url,
    cooldownDays: shown?.deactivation_cooldown_period_days ?? undefined,
  };

  if (shown?.category_type === 'perk') {
    return { ...base, type: 'perk', description: description ?? '' };
  }

  if (shown?.category_type !== 'level' || !metadata.guild_features) {
    return null;
  }

  const [none] = BOOST_LEVEL_LIMITS;
  const levels = getChain(listings, listing).map((level) => level.sku.powerup_metadata?.guild_features);

  const sum = (kind: Exclude<keyof NonNullable<PowerupMetadata['guild_features']>, 'features'>) => {
    return levels.reduce((total, features) => total + (features?.[kind] ?? 0), 0);
  };

  return {
    ...base,
    type: 'level',
    features: metadata.guild_features,
    slots: {
      emojis: none.emojis + sum('additional_emoji_slots'),
      stickers: none.stickers + sum('additional_sticker_slots'),
      sounds: none.sounds + sum('additional_sound_slots'),
    },
  };
};

/**
 * Server boosts: what servers get for them, and where the user's own ones go. Nothing in here buys, renews or cancels
 * anything. That's only on Discord's own pages.
 */
export const createBoostActions = (context: ActionContext) => {
  const { rest, dispatcher, stores, permissions } = context;

  const loadCatalog = createLoader<Powerup[]>(context, {
    get: (guildId) => stores.powerups.getState().catalog[guildId],
    set: (guildId, powerups) => dispatcher.dispatch('POWERUP_CATALOG_CHANGE', { guildId, powerups }),

    request: async (guildId) => {
      const listings = await rest.get<PowerupListing[]>(Routes.boosts.listings, {
        query: { application_id: POWERUPS_APPLICATION_ID, guild_id: guildId },
      });

      return listings
        .map((listing) => toPowerup(listing, listings))
        .filter((powerup) => powerup !== null)
        .sort((a, b) => (a.skuId >= b.skuId ? 1 : -1));
    },

    maxAge: DAY,
  });

  const loadEntitlements = createLoader<GuildEntitlement[]>(context, {
    get: (guildId) => stores.powerups.getState().entitlements[guildId],
    set: (guildId, entitlements) => dispatcher.dispatch('GUILD_ENTITLEMENTS_CHANGE', { guildId, entitlements }),
    request: (guildId) => rest.get(Routes.boosts.powerups(guildId), { query: { include_ends_at: true } }),
    maxAge: HOUR,
  });

  const loadApplied = createLoader<AppliedBoost[]>(context, {
    get: (guildId) => stores.boosts.getState().applied[guildId],
    set: (guildId, boosts) => dispatcher.dispatch('APPLIED_BOOSTS_CHANGE', { guildId, boosts }),
    request: (guildId) => rest.get(Routes.boosts.ofGuild(guildId), { query: { include_ended: true } }),
  });

  const loadSlots = createLoader<BoostSlot[]>(context, {
    get: () => stores.boosts.getState().slots,
    set: (_key, slots) => dispatcher.dispatch('BOOST_SLOTS_CHANGE', { slots }),
    request: () => rest.get(Routes.boosts.slots),
  });

  const refresh = ({ guild_id: guildId }: { guild_id: string }) => {
    if (permissions.canInGuild(guildId, Permissions.Administrator)) {
      void loadEntitlements(guildId, { force: true });
      void loadApplied(guildId, { force: true });
    }
  };

  dispatcher.subscribe('GUILD_POWERUP_ENTITLEMENTS_CREATE', refresh);
  dispatcher.subscribe('GUILD_POWERUP_ENTITLEMENTS_DELETE', refresh);
  dispatcher.subscribe('GUILD_APPLIED_BOOSTS_UPDATE', refresh);

  return {
    /** What a server can get for boosts. */
    loadCatalog,

    /** What it has for them. */
    loadEntitlements,

    /** Who boosts it, with boosts that are over. */
    loadApplied,

    /** The user's own boosts. */
    loadSlots: (options?: { force?: boolean }) => loadSlots(ME, options),

    /** Uses boosts of the server for a level or a perk, or gives them back. Only for its administrators. */
    setPowerup: (guildId: string, skuId: string, isOn: boolean) => {
      const path = Routes.boosts.powerup(guildId, skuId);

      return isOn ? rest.post(path) : rest.delete(path);
    },

    /**
     * Uses boosts that the user has for a server. They stay there for `BOOST_COOLDOWN_DAYS`, so always ask first. With
     * `isForPowerup` the server doesn't go up a level by itself.
     */
    apply: async (guildId: string, slotIds: string[], { isForPowerup = false } = {}) => {
      await rest.put(Routes.boosts.ofGuild(guildId), {
        body: { user_premium_guild_subscription_slot_ids: slotIds, disable_powerup_auto_apply: isForPowerup },
      });

      void loadSlots(ME, { force: true });
    },

    /** Takes a boost out of a server, for when it goes to another. */
    remove: async (guildId: string, boostId: string) => {
      await rest.delete(Routes.boosts.applied(guildId, boostId));

      void loadSlots(ME, { force: true });
    },
  };
};
