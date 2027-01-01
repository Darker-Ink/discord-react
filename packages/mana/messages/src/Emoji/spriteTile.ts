import { forEachUnicodeEmoji } from './unicodeEmoji';

export interface EmojiTile {
  /** Emoji that come in skin tones have sheets of their own, one for each tone. */
  hasSkinTones: boolean;

  /** One of `SKIN_TONE_SURROGATES`, or `''` for the yellow one. */
  skinTone: string;

  /** Its place on the sheet, in reading order. */
  index: number;
}

let tiles: Map<string, EmojiTile> | null = null;

/** The client numbers both kinds of emoji in the order of the picker. */
const buildTiles = () => {
  const built = new Map<string, EmojiTile>();
  let plainCount = 0;
  let diverseCount = 0;

  forEachUnicodeEmoji(({ surrogates, hasDiversity, diversityChildren }) => {
    if (!hasDiversity) {
      built.set(surrogates, { hasSkinTones: false, skinTone: '', index: plainCount++ });

      return;
    }

    const index = diverseCount++;

    built.set(surrogates, { hasSkinTones: true, skinTone: '', index });

    for (const [skinTone, variant] of Object.entries(diversityChildren)) {
      if (variant != null) built.set(variant.surrogates, { hasSkinTones: true, skinTone, index });
    }
  });

  return built;
};

/** Where an emoji is on the sprite sheets of Discord's client. Those don't have all of them. */
export const getEmojiTile = (surrogates: string): EmojiTile | null => {
  tiles ??= buildTiles();

  return tiles.get(surrogates) ?? null;
};
