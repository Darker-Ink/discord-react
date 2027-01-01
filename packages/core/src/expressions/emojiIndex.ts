import { DAY } from '@core/constants';
import { compareSnowflakes, getSnowflakeTime } from '@core/lib';
import type { CustomEmoji } from '@core/types';

/** What's needed of a normal emoji. Whoever has the list of them can have more in there. */
export interface UnicodeEmoji {
  /** The first is the one that's shown. */
  names: string[];
}

export type IndexedEmoji<Unicode extends UnicodeEmoji = UnicodeEmoji> =
  | { type: 'unicode'; name: string; emoji: Unicode }
  /** The name can end with `~1` and so on, when others have the same one. Then it's only what's written for it. */
  | { type: 'custom'; name: string; emoji: CustomEmoji };

export interface EmojiIndex<Unicode extends UnicodeEmoji = UnicodeEmoji> {
  /** Every emoji, normal ones first and then those of the open server. */
  all: IndexedEmoji<Unicode>[];

  /** By the name between the colons, and other names of normal emojis. */
  byName: Map<string, IndexedEmoji<Unicode>>;

  /** Custom ones. */
  byId: Map<string, IndexedEmoji<Unicode>>;
}

export interface EmojiIndexOptions<Unicode extends UnicodeEmoji> {
  /** All normal emojis. */
  unicode: Unicode[];

  /** From the `expressions` store. */
  usableEmojis: Record<string, CustomEmoji[]>;

  /** The user's servers in the order of their list. */
  guildIds: string[];

  /** The open server. Its emojis keep their names when others have the same. */
  guildId: string | null;
}

/** Gives every emoji a name of its own. Keep the result: it goes through all emojis of all servers. */
export const createEmojiIndex = <Unicode extends UnicodeEmoji>({
  unicode,
  usableEmojis,
  guildIds,
  guildId,
}: EmojiIndexOptions<Unicode>): EmojiIndex<Unicode> => {
  const byName = new Map<string, IndexedEmoji<Unicode>>();
  const byId = new Map<string, IndexedEmoji<Unicode>>();
  const counts = new Map<string, number>();

  const normal = unicode.map((emoji): IndexedEmoji<Unicode> => ({ type: 'unicode', name: emoji.names[0], emoji }));

  for (const item of normal) {
    byName.set(item.name, item);
    counts.set(item.name, 1);
  }

  const orderedIds = [...(guildId ? [guildId] : []), ...guildIds.filter((id) => id !== guildId)];

  const custom = orderedIds.flatMap((id) => {
    return (usableEmojis[id] ?? []).map((emoji): IndexedEmoji<Unicode> => {
      const count = counts.get(emoji.name) ?? 0;
      const item = { type: 'custom' as const, name: count > 0 ? `${emoji.name}~${count}` : emoji.name, emoji };

      counts.set(emoji.name, count + 1);
      byName.set(item.name, item);
      byId.set(emoji.id, item);

      return item;
    });
  });

  // Custom ones win over the other names of normal ones.
  for (const item of normal) {
    for (const name of (item.emoji as Unicode).names) {
      if (!byName.has(name)) {
        byName.set(name, item);
      }
    }
  }

  return { all: [...normal, ...custom], byName, byId };
};

const NEW_FOR = 60 * DAY;
const MAX_NEW = 3;

/** The last emojis that a server got, for the top of the picker. */
export const getNewEmojis = (emojis: CustomEmoji[], now = Date.now()) => {
  return emojis
    .filter(({ id }) => now - getSnowflakeTime(id) <= NEW_FOR)
    .sort((a, b) => compareSnowflakes(b.id, a.id))
    .slice(0, MAX_NEW);
};
