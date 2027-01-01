import type { FrecencyUserSettings_FrecencyItem as FrecencyItem } from 'discord-protos/dist/discord_protos/discord_users/v1/FrecencyUserSettings';
import { DAY } from '@core/constants';
import type { FrecencySettings, SectionName } from './messages';

/** Something the user picked. `time` is in milliseconds since 1970. */
export interface Use {
  key: string;
  time: number;
}

/** Uses in the last days count more. The first number is the days it goes up to, the second what a use counts. */
type Weights = [days: number, weight: number][];

const MONTHS: Weights = [
  [3, 100],
  [15, 70],
  [30, 50],
  [45, 30],
  [80, 10],
  [Infinity, 1],
];

const DAYS: Weights = [
  [0, 100],
  [1, 70],
  [3, 50],
  [6, 30],
  [Infinity, 10],
];

interface UseKindOptions {
  section: SectionName<'frecency'>;

  /** Where the items are in the section. */
  field: string;

  weights?: Weights;

  /** What's multiplied with the weight. */
  factor?: number;

  /** How many are kept. The ones that weren't used for the longest go first. */
  limit?: number;
}

const KINDS = {
  /** In messages. By id, or the name of a normal one, like `thumbsup`. */
  emoji: { section: 'emojiFrecency', field: 'emojis' },

  reaction: { section: 'emojiReactionFrecency', field: 'emojis' },
  sticker: { section: 'stickerFrecency', field: 'stickers' },
  sound: { section: 'playedSoundFrecency', field: 'playedSounds' },

  /** By id. A server's own version of a command has `:` and the server's id after it. */
  command: { section: 'applicationCommandFrecency', field: 'applicationCommands', factor: 0.01, limit: 500 },

  application: { section: 'applicationFrecency', field: 'applications' },

  /** Servers and channels that were opened. */
  place: { section: 'guildAndChannelFrecency', field: 'guildAndChannels', weights: DAYS },
} satisfies Record<string, UseKindOptions>;

export type UseKind = keyof typeof KINDS;

export const USE_KINDS = Object.keys(KINDS) as UseKind[];

const DEFAULT_LIMIT = 100;

/** Only the last ones have a say in the score. */
const MAX_RECENT_USES = 10;

type Items = Record<string, FrecencyItem>;

export const getUseKind = (kind: UseKind): UseKindOptions => KINDS[kind];

const computeScores = ({ recentUses, totalUses }: FrecencyItem, kind: UseKind, now: number) => {
  const { weights = MONTHS, factor = 1 } = getUseKind(kind);
  const times = recentUses.map(Number).filter((time) => time > 0);

  const score = times.slice(0, MAX_RECENT_USES).reduce((sum, time) => {
    const days = Math.trunc((now - time) / DAY);

    return sum + factor * (weights.find(([end]) => days <= end)?.[1] ?? 0);
  }, 0);

  return { score, frecency: times.length > 0 ? Math.ceil(totalUses * (score / times.length)) : 0 };
};

const getLastUse = ({ recentUses }: FrecencyItem) => Number(recentUses.at(-1) ?? 0n);

const addUse = (items: Items, { key, time }: Use) => {
  const item = items[key] ?? { totalUses: 0, recentUses: [], frecency: 0, score: 0 };
  const use = BigInt(time);

  // It's there when the save worked but the answer was lost.
  if (!item.recentUses.includes(use)) {
    items[key] = {
      ...item,
      totalUses: item.totalUses + 1,
      recentUses: [...item.recentUses, use].sort((a, b) => Number(a - b)).slice(-MAX_RECENT_USES),
    };
  }
};

/** Counts uses in a section, and updates the scores of everything in it. */
export const addUses = (section: object, kind: UseKind, uses: Use[], now = Date.now()) => {
  const { field, limit = DEFAULT_LIMIT } = getUseKind(kind);
  const sections = section as Record<string, Items>;
  const items = { ...sections[field] };

  uses.forEach((use) => addUse(items, use));

  const kept = Object.entries(items)
    .sort(([, a], [, b]) => getLastUse(b) - getLastUse(a))
    .slice(0, limit);

  sections[field] = Object.fromEntries(
    kept.map(([key, item]) => {
      const { score, frecency } = computeScores(item, kind, now);

      return [key, { ...item, score: Math.round(score), frecency }];
    }),
  );
};

export interface RankedUse {
  key: string;

  /** How recent the last uses are, for the order of search results. */
  score: number;

  /** Also counts how often it was used in total. Lists of what's used the most are sorted by it. */
  frecency: number;

  /** In milliseconds since 1970. */
  lastUse: number;
}

/** How much something counts that was used once. */
export const scoreUse = (kind: UseKind, time: number, now = Date.now()) => {
  return computeScores({ recentUses: [BigInt(time)], totalUses: 1, frecency: 0, score: 0 }, kind, now).score;
};

/** What the user picks the most, first. Keep the result: it goes through everything they ever picked. */
export const rankUses = (settings: FrecencySettings | null, kind: UseKind, now = Date.now()): RankedUse[] => {
  const { section, field } = getUseKind(kind);
  const items = (settings?.[section] as Record<string, Items> | undefined)?.[field] ?? {};

  return Object.entries(items)
    .map(([key, item]) => ({ key, ...computeScores(item, kind, now), lastUse: getLastUse(item) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.frecency - a.frecency);
};
