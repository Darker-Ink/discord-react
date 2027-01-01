import type { ShownVideo } from '@discord/core';
import { client } from '@/shared/lib/client';

/** A video can be on the screen twice, like in the row and in a small preview. By video, then by the tile. */
const shown = new Map<string, Map<object, ShownVideo>>();

/** Says how large a tile shows a video, and with null that it doesn't anymore. Cameras have no stream key. */
export const setVideoShown = (streamKey: string | null, userId: string, tile: object, video: ShownVideo | null) => {
  const id = streamKey ?? userId;
  const tiles = shown.get(id) ?? new Map<object, ShownVideo>();

  if (video) {
    tiles.set(tile, video);
  } else if (!tiles.delete(tile)) {
    return;
  }

  if (tiles.size > 0) {
    shown.set(id, tiles);
  } else {
    shown.delete(id);
  }

  const [largest = null] = [...tiles.values()].sort((a, b) => b.pixelCount - a.pixelCount);

  client.voice.setVideoShown(streamKey, userId, largest);
};
