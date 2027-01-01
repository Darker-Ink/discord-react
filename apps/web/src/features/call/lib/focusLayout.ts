import { ROW_TILE_HEIGHT } from './rowParticipants';
import { TILE_GAP } from './gridLayout';
import { TILE_RATIO } from './tileSize';

/** What the header and the buttons keep free at the top and the bottom, in pixels. */
const CONTROLS_HEIGHT = 72;

/** In less height there's no row, in pixels. */
const MIN_HEIGHT_WITH_ROW = 384;

export const ROW_HEIGHT = ROW_TILE_HEIGHT + TILE_GAP;

export const hasRoomForRow = (height: number) => height > MIN_HEIGHT_WITH_ROW;

interface FocusOptions {
  /** Of everything, in pixels. */
  width: number;

  height: number;
  hasRow: boolean;

  /** The shape of the video. Null without one. */
  ratio: number | null;
}

/** Where the large tile is, and what's next to it. All of it in pixels. */
export const getFocusLayout = ({ width, height, hasRow, ratio = TILE_RATIO }: FocusOptions) => {
  const shape = ratio ?? TILE_RATIO;
  const edge = hasRow ? CONTROLS_HEIGHT + ROW_HEIGHT / 2 + TILE_GAP : 0;
  const roomHeight = height - 2 * edge;
  const roomWidth = roomHeight * shape;
  const videoHeight = Math.floor(Math.min(width, roomWidth) / shape);

  /** How much of the tile is behind the buttons of the screen. */
  const covered = Math.max(0, CONTROLS_HEIGHT - (height - videoHeight) / 2);

  return {
    ratio: shape,
    tileWidth: Math.max(0, roomWidth),
    covered,
    toggleBottom: hasRow ? -2 * TILE_GAP : 40 + covered,
    hasNoBorder: roomWidth >= width || roomHeight >= height,

    /** The row can appear without waiting for the tile to make room. */
    isRowFree: height > width / shape + CONTROLS_HEIGHT + ROW_HEIGHT + TILE_GAP,
  };
};
