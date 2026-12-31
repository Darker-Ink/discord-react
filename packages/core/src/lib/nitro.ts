import type { User } from '@core/types';

/** `premium_type` of an account. Classic is what Nitro was at first, some people still have it. */
export const NitroType = {
  None: 0,
  Classic: 1,
  Nitro: 2,
  Basic: 3,
} as const;

const ANY_NITRO: number[] = [NitroType.Classic, NitroType.Nitro, NitroType.Basic];
const FULL_NITRO: number[] = [NitroType.Nitro];

/** Which kinds of Nitro have each feature. */
const NITRO_FEATURES = {
  /** Animated emojis, and emojis of other servers. */
  customEmojis: ANY_NITRO,

  longMessages: FULL_NITRO,
  colorThemes: FULL_NITRO,
};

export type NitroFeature = keyof typeof NITRO_FEATURES;

export const hasNitroFeature = (user: User | null, feature: NitroFeature) => {
  return NITRO_FEATURES[feature].includes(user?.premium_type ?? NitroType.None);
};

/** The most characters a message can have. */
export const getMessageLimit = (user: User | null) => (hasNitroFeature(user, 'longMessages') ? 4000 : 2000);

const MEGABYTE = 1024 * 1024;

const FILE_LIMITS: Record<number, number> = {
  [NitroType.Classic]: 50,
  [NitroType.Basic]: 50,
  [NitroType.Nitro]: 500,
};

/** By the boost level of the server. */
const GUILD_FILE_LIMITS = [10, 10, 50, 100];

/** The most bytes a file can have. */
export const getFileLimit = (user: User | null, premiumTier = 0) => {
  return (
    MEGABYTE * Math.max(FILE_LIMITS[user?.premium_type ?? NitroType.None] ?? 0, GUILD_FILE_LIMITS[premiumTier] ?? 0)
  );
};
