import type { CallStream, CallUser } from '@discord/core';
import type { MouseEvent } from 'react';

/** What has a tile. Apps that people use together don't have one yet. */
export type TileParticipant = CallUser | CallStream;

export interface TileMenuOptions {
  /** Opened with the button in the tile, so it only has what's about the call. */
  isMinimal: boolean;

  onClose: () => void;
}

export type OpenTileMenu = (
  participant: TileParticipant,
  event: MouseEvent<HTMLElement>,
  options: TileMenuOptions,
) => void;

export type ClickTile = (participant: TileParticipant, event: MouseEvent<HTMLElement>) => void;
