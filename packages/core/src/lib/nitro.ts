import { MEGABYTE, NitroType } from '@core/constants';
import type { Guild, User } from '@core/types';

const ANY_NITRO: number[] = [NitroType.Classic, NitroType.Nitro, NitroType.Basic];
const FULL_NITRO: number[] = [NitroType.Nitro];
const NITRO_WITHOUT_BASIC: number[] = [NitroType.Classic, NitroType.Nitro];
const NITRO_WITHOUT_CLASSIC: number[] = [NitroType.Nitro, NitroType.Basic];

/** Which kinds of Nitro have each feature. */
const NITRO_FEATURES = {
  /** Animated emojis, and emojis of other servers. */
  customEmojis: ANY_NITRO,

  superReactions: ANY_NITRO,

  /** Stickers of other servers. Classic came before there were any. */
  customStickers: NITRO_WITHOUT_CLASSIC,

  /** Sounds of other servers. */
  customSounds: FULL_NITRO,

  /** A sound that plays when the user joins a voice channel. */
  entranceSounds: FULL_NITRO,

  /** Shared screens in more than 720p, or with 60 pictures in a second. */
  largeStreams: NITRO_WITHOUT_BASIC,

  /** Shared screens in their own size. */
  sourceStreams: FULL_NITRO,

  longMessages: FULL_NITRO,
  scheduledMessages: FULL_NITRO,
  colorThemes: FULL_NITRO,
  appIcons: FULL_NITRO,

  /** Emoji, an animation and a text of their own while the user types. */
  typingIndicator: FULL_NITRO,

  /** Banners and colors on the profile, and the order of the badges. */
  profileCustomization: FULL_NITRO,

  /** More than three channels on the Favorites page. */
  favoriteChannels: FULL_NITRO,

  /** Games that came with Nitro, until 2019. */
  nitroGames: FULL_NITRO,
};

export type NitroFeature = keyof typeof NITRO_FEATURES;

export const hasNitroFeature = (user: User | null, feature: NitroFeature) => {
  return NITRO_FEATURES[feature].includes(user?.premium_type ?? NitroType.None);
};

/** The most characters a message can have. */
export const getMessageLimit = (user: User | null) => (hasNitroFeature(user, 'longMessages') ? 4000 : 2000);

const DEFAULT_FILE_LIMIT = 20;

const FILE_LIMITS: Record<number, number> = {
  [NitroType.Classic]: 50,
  [NitroType.Basic]: 50,
  [NitroType.Nitro]: 500,
};

/** Servers get these with boosts. */
const GUILD_FILE_LIMITS: [feature: string, megabytes: number][] = [
  ['MAX_FILE_SIZE_50_MB', 50],
  ['MAX_FILE_SIZE_100_MB', 100],
];

/** The most bytes a file can have. The server is the one it's sent in. */
export const getFileLimit = (user: User | null, guild?: Guild) => {
  const features: string[] = guild?.features ?? [];
  const guildLimits = GUILD_FILE_LIMITS.filter(([feature]) => features.includes(feature)).map(([, limit]) => limit);
  const userLimit = FILE_LIMITS[user?.premium_type ?? NitroType.None] ?? 0;

  return MEGABYTE * Math.max(DEFAULT_FILE_LIMIT, userLimit, ...guildLimits);
};

/** How many messages can wait to be sent later. */
export const getScheduledMessageLimit = (user: User | null) => (hasNitroFeature(user, 'scheduledMessages') ? 25 : 1);
