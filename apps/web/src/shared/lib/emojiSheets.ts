import { SKIN_TONE_SURROGATES, getEmojiTile, type EmojiSprite } from 'discord-mana';
import { getArtworkURL } from './cdn';

interface Sheets {
  plain: string;

  /** Emoji with skin tones: yellow, then light to dark. */
  skinTones: string[];
}

const COLUMNS = 42;
const ROWS = 39;
const SKIN_TONE_COLUMNS = 10;
const SKIN_TONE_ROWS = 32;

/** In px, of a tile. Each size has its own sheets, because they get blurry at another one. */
const SMALL = 40;

const SMALL_SHEETS: Sheets = {
  plain: '56da4c4b7a8f39b29b6026ea43e1e459534a7f95686eb270e3cfbcbb14a04a12',
  skinTones: [
    'eed5b886261274f165391d3e44dbaa17c9ee2544d0e00670c674f49f6bef6dc6',
    '72676670cd6cf55bd943fe4a2e87c4b62dec2f11a7c030362ada14539e0a0233',
    '6cd5bf7d3cb1531efa74a5f0883bfa49ca9510a0a3a71d86ffa06b4e5b8eb68a',
    'b0871812d973c6d8329c77fcd2bbf76c02c1537295c7de635f8f92cd52abc041',
    '52303b744e171894c5cd6509bc92c33110590e9c4ff96ae8f12dd710523f72a2',
    'd73e583fadc59127c49e2958cf4fba937cc6d0c785103e7ded95b3a82058da40',
  ],
};

const LARGE_SHEETS: Sheets = {
  plain: '3e690084f78c91183b1bdb6def26ac86389337e4f2370df3d74e3ed0538f48f8',
  skinTones: [
    'daf50411e89b806cc2f7da71aee16fe3002e433ac94670d0d4ba06cb282dedad',
    '3a9985d13d4924137b4e61094dc43255cb8504404386590ba28db17a995fc9a7',
    '7738f3765ebde925686e92e5673679da36d71236d982e234926eb569a14be224',
    '7629c02ad3baa7dfe55b52fc9265179d1f339e23ee623bf7a5265f59a96ad28a',
    '8b869cb91387b2f48ad13d0887b99e6da2d05a1cbb27a8027094ba8e230c85ba',
    '57cd83a3845a117aa29494a481aadab8af691068ca8ad5fa24e6402d835aa0a2',
  ],
};

const SKIN_TONES: string[] = ['', ...SKIN_TONE_SURROGATES];

/** Where the emoji picker finds an emoji on Discord's own sprite sheets. */
export const getEmojiSprite = ({ name, size = SMALL }: { name: string; size?: number }): EmojiSprite | null => {
  const tile = getEmojiTile(name);

  if (!tile) {
    return null;
  }

  const sheets = size > SMALL ? LARGE_SHEETS : SMALL_SHEETS;
  const columns = tile.hasSkinTones ? SKIN_TONE_COLUMNS : COLUMNS;

  return {
    url: getArtworkURL(tile.hasSkinTones ? sheets.skinTones[SKIN_TONES.indexOf(tile.skinTone)] : sheets.plain, 'png'),
    column: tile.index % columns,
    row: Math.floor(tile.index / columns),
    columns,
    rows: tile.hasSkinTones ? SKIN_TONE_ROWS : ROWS,
  };
};
