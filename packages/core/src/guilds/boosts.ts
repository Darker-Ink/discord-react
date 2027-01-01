import { BOOST_LEVEL_LIMITS, ClientGuildFeature, GuildFeature, PERK_COSTS, PowerupSku } from '@core/constants';
import type { AppliedBoost, BoostSlot, Guild, GuildEntitlement, Powerup } from '@core/types';
import { hasGuildFeature } from './features';

type BoostedGuild = Pick<Guild, 'premium_tier' | 'premium_subscription_count' | 'premium_features' | 'features'>;

/** The levels from 1 on. */
export const LEVEL_SKUS: readonly string[] = [PowerupSku.Level1, PowerupSku.Level2, PowerupSku.Level3];

/** The packs of badges for the server's tag, in the order that they're shown. */
export const BADGE_PACK_SKUS: readonly string[] = [
  PowerupSku.CrawlyBadges,
  PowerupSku.FlexBadges,
  PowerupSku.PlantBadges,
  PowerupSku.PetBadges,
];

/** The perks that also come with a level. */
const PERK_LEVELS: Record<string, number> = { [PowerupSku.VanityUrl]: 3 };
const FEATURE_LEVELS: Record<string, number> = { [GuildFeature.VanityURL]: 3 };

/** What servers have without boosts when they have every level for free. */
const OVERRIDE_SKUS = new Set<string>([...LEVEL_SKUS, ...BADGE_PACK_SKUS, PowerupSku.ServerTag, PowerupSku.RoleStyles]);

/** With these free, only the link costs boosts. */
const hasFreeLevels = (guild: Pick<Guild, 'features'>) => hasGuildFeature(guild, ClientGuildFeature.Tier3Override);

const getGameServerCost = ({ sku }: GuildEntitlement) => {
  return sku?.tenant_metadata?.guild_monetization?.game_server?.boost_price ?? 0;
};

const getPerkCost = (guild: BoostedGuild) => {
  const isFree = hasFreeLevels(guild);

  return (guild.premium_features?.features ?? [])
    .filter((feature) => guild.premium_tier < (FEATURE_LEVELS[feature] ?? Infinity))
    .filter((feature) => !isFree || feature === GuildFeature.VanityURL)
    .reduce((sum, feature) => sum + (PERK_COSTS[feature] ?? 0), 0);
};

export interface BoostCounts {
  available: number;
  spent: number;
  total: number;
}

/** How many boosts a server has, and how many of them it used. */
export const getBoostCounts = (guild: BoostedGuild, entitlements: GuildEntitlement[] = []): BoostCounts => {
  const total = guild.premium_subscription_count ?? 0;
  const level = hasFreeLevels(guild) ? 0 : (BOOST_LEVEL_LIMITS[guild.premium_tier]?.boosts ?? 0);
  const spent = level + getPerkCost(guild) + entitlements.reduce((sum, one) => sum + getGameServerCost(one), 0);

  return { total, spent, available: Math.max(0, total - spent) };
};

/** The level that a server has with this many boosts, when it uses them for nothing else. */
export const getLevelForBoosts = (boosts: number) => {
  return Math.max(
    0,
    BOOST_LEVEL_LIMITS.findLastIndex((limits) => boosts >= limits.boosts),
  );
};

/** The boosts that are for the level, or could be. */
export const getLevelBoosts = (guild: BoostedGuild, entitlements?: GuildEntitlement[]) => {
  const level = hasFreeLevels(guild) ? 0 : (BOOST_LEVEL_LIMITS[guild.premium_tier]?.boosts ?? 0);

  return level + getBoostCounts(guild, entitlements).available;
};

export interface PowerupStatus {
  /**
   * - `inactive`: the server doesn't have it
   * - `bought`: for its boosts
   * - `level`: it comes with the server's level
   * - `free`: Discord gave it every level
   */
  type: 'inactive' | 'bought' | 'level' | 'free';

  /** When the server loses it. */
  endsAt: string | null;
}

const INACTIVE: PowerupStatus = { type: 'inactive', endsAt: null };

const findEntitlement = (entitlements: GuildEntitlement[], skuId: string | undefined) => {
  return entitlements.find(({ sku_id: id }) => id === skuId);
};

/** Whether a server has something that it can get for boosts, and what for. */
export const getPowerupStatus = (
  guild: BoostedGuild,
  { skuId }: Pick<Powerup, 'skuId'>,
  entitlements: GuildEntitlement[] = [],
): PowerupStatus => {
  const level = PERK_LEVELS[skuId];

  if (level !== undefined && guild.premium_tier >= level) {
    return { type: 'level', endsAt: findEntitlement(entitlements, LEVEL_SKUS[level - 1])?.ends_at ?? null };
  }

  if (hasFreeLevels(guild) && OVERRIDE_SKUS.has(skuId)) {
    return { type: 'free', endsAt: null };
  }

  const entitlement = findEntitlement(entitlements, skuId);

  return entitlement ? { type: 'bought', endsAt: entitlement.ends_at ?? null } : INACTIVE;
};

/** The level that a perk also comes with. */
export const getPowerupLevelSku = ({ skuId }: Pick<Powerup, 'skuId'>) => {
  return PERK_LEVELS[skuId] === undefined ? undefined : LEVEL_SKUS[PERK_LEVELS[skuId] - 1];
};

/** What has to be turned on before it, or off before it goes off. */
export const getBlockingPowerup = (
  { skuId, dependencies }: Powerup,
  isOn: boolean,
  catalog: Powerup[],
  entitlements: GuildEntitlement[],
) => {
  const isUnlocked = (id: string) => findEntitlement(entitlements, id) !== undefined;

  return isOn
    ? catalog.find((other) => other.dependencies.includes(skuId) && isUnlocked(other.skuId))
    : catalog.find((other) => dependencies.includes(other.skuId) && !isUnlocked(other.skuId));
};

/** How many more boosts a server needs for it. A level gives back what its perks cost that come with it. */
export const getMissingBoosts = (
  guild: BoostedGuild,
  powerup: Powerup,
  catalog: Powerup[],
  entitlements: GuildEntitlement[] = [],
) => {
  const { total, spent } = getBoostCounts(guild, entitlements);

  const included = catalog.filter((other) => {
    return getPowerupLevelSku(other) === powerup.skuId && findEntitlement(entitlements, other.skuId);
  });

  const available = Math.max(0, total - spent + included.reduce((sum, { cost }) => sum + cost, 0));

  return Math.max(0, powerup.cost - available);
};

export const isBoostOnCooldown = ({ cooldown_ends_at: endsAt }: BoostSlot, now = Date.now()) => {
  return endsAt !== null && endsAt !== undefined && Date.parse(endsAt) >= now;
};

/** How many boosts a server can use, for the highest level and every perk that doesn't come with one. */
export const getMaxBoosts = (guild: Pick<Guild, 'features'>) => {
  const perks = Object.entries(PERK_COSTS).filter(([feature]) => !(feature in FEATURE_LEVELS));
  const levels = hasFreeLevels(guild) ? 0 : BOOST_LEVEL_LIMITS[3].boosts;

  return perks.reduce((total, [, cost]) => total + cost, levels);
};

/** It can go to a server right now. */
export const isBoostAvailable = (slot: BoostSlot, now = Date.now()) => {
  return !slot.premium_guild_subscription && !isBoostOnCooldown(slot, now);
};

export const isBoostOver = ({ ended, ends_at: endsAt }: AppliedBoost, now = Date.now()) => {
  return Boolean(ended) || (Boolean(endsAt) && Date.parse(endsAt!) <= now);
};
