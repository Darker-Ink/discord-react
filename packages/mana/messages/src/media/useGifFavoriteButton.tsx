import { useCallback, type ReactNode } from 'react';
import accessoriesStyles from '../Message/MessageAccessories.module.css';
import { useMediaContext } from './MediaContext';

/** A GIF in a message that can be a favorite. */
export interface FavoritableGif {
  /** What's sent when it's picked: its page, or the file. */
  url: string;
  src: string;
  isVideo: boolean;
  /** An image of a GIF that's a video. */
  imageSrc?: string;
  width: number;
  height: number;
}

interface FavoritableMedia {
  url: string;
  proxyUrl?: string | null;
  isAnimated?: boolean;
  width?: number | null;
  height?: number | null;
}

/** Draws the star that's over a GIF, when the app has favorites. Null for what isn't a GIF. */
export const useGifFavoriteButton = () => {
  const { renderGifFavoriteButton } = useMediaContext();
  return useCallback(
    (gif: FavoritableGif | null): ReactNode =>
      gif != null && renderGifFavoriteButton != null ? (
        <div className={accessoriesStyles.gifFavoriteButton}>{renderGifFavoriteButton(gif)}</div>
      ) : null,
    [renderGifFavoriteButton],
  );
};

/** Null when it doesn't move. */
export const toFavoritableGif = ({
  url,
  proxyUrl,
  isAnimated,
  width,
  height,
}: FavoritableMedia): FavoritableGif | null => {
  const src = proxyUrl ?? url;
  return width && height && (isAnimated || /\.gif($|\?|#)/i.test(src))
    ? { url, src, isVideo: false, width, height }
    : null;
};
