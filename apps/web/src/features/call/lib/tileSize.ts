/** Every tile of a call has this shape. */
export const TILE_RATIO = 16 / 9;

/** In pixels. Small tiles leave things out. */
export const TILE_WIDTHS = {
  /** Up to here there's no name. */
  tiny: 124,

  /** From here on there's room for a large button and large corners. */
  roomy: 195,

  /** Up to here everything is closer together. */
  compact: 220,
};

/** Where an avatar in a tile is half as large. */
export const SMALL_AVATAR_WIDTH = TILE_WIDTHS.tiny;
