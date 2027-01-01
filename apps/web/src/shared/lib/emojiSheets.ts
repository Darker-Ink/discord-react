import { SKIN_TONE_SURROGATES, getEmojiTile, type EmojiSprite } from 'discord-mana';

const SHEETS = import.meta.glob<string>('@/shared/assets/emoji-sheets/*/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

const COLUMNS = 42;
const ROWS = 39;
const SKIN_TONE_COLUMNS = 10;
const SKIN_TONE_ROWS = 32;

/** In px, of a tile. Each size has its own sheets, because they get blurry at another one. */
const SMALL = 40;

const SKIN_TONES: string[] = ['', ...SKIN_TONE_SURROGATES];
const SKIN_TONE_NAMES = ['yellow', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'];

/** Where the emoji picker finds an emoji on Discord's own sprite sheets. */
export const getEmojiSprite = ({ name, size = SMALL }: { name: string; size?: number }): EmojiSprite | null => {
  const tile = getEmojiTile(name);

  if (!tile) {
    return null;
  }

  const folder = size > SMALL ? 'large' : 'small';
  const file = tile.hasSkinTones ? `${SKIN_TONE_NAMES[SKIN_TONES.indexOf(tile.skinTone)]}-skin` : 'plain';
  const columns = tile.hasSkinTones ? SKIN_TONE_COLUMNS : COLUMNS;

  return {
    url: SHEETS[`/src/shared/assets/emoji-sheets/${folder}/${file}.png`],
    column: tile.index % columns,
    row: Math.floor(tile.index / columns),
    columns,
    rows: tile.hasSkinTones ? SKIN_TONE_ROWS : ROWS,
  };
};
