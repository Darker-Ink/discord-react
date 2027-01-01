import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { AnalyticsIcon } from 'discord-mana';
import { useState } from 'react';
import { useFavoriteGifs } from '@/features/gifs/hooks/useFavoriteGifs';
import { useGifCategories } from '@/features/gifs/hooks/useGifCategories';
import { isVideoFile } from '@/features/gifs/lib/gifs';
import { getColumnCount } from '@/features/gifs/lib/masonry';
import styles from './GifCategories.module.css';
import { PickerGif } from './PickerGif';
import { Masonry } from './Masonry';

const MAX_COLUMNS = 6;
const LOADING_ROWS = 4;

/** Under the color of the favorites, while there are none. */
const NO_FAVORITES_GIF = 'https://media.giphy.com/media/1TOSaJsWtnhe0/giphy.gif';

const getTileHeight = () => 110;

export type GifSource = { type: 'favorites' } | { type: 'trending' } | { type: 'category'; name: string };

interface Category {
  source: GifSource;
  name: string;
  src: string;
  isVideo: boolean;
}

interface GifCategoriesProps {
  /** Of the picker, in pixels. */
  width: number;

  hasFavorites: boolean;
  onSelect: (source: GifSource) => void;
}

/** What the picker starts with. */
export const GifCategories = ({ width, hasFavorites, onSelect }: GifCategoriesProps) => {
  const { categories, trendingSrc } = useGifCategories();
  const favorites = useFavoriteGifs();
  const [favorite] = useState(() => favorites.at(Math.floor(Math.random() * favorites.length)));

  if (categories.length === 0) {
    return (
      <div className={styles.loading}>
        {Array.from({ length: getColumnCount(width, MAX_COLUMNS) * LOADING_ROWS }, (_, index) => (
          <div key={index} className={styles.placeholder} />
        ))}
      </div>
    );
  }

  const tiles: Category[] = [
    ...(hasFavorites
      ? [
          {
            source: { type: 'favorites' as const },
            name: intl.string(t.CATEGORY_FAVORITE),
            src: favorite?.src ?? NO_FAVORITES_GIF,
            isVideo: favorite?.isVideo ?? false,
          },
        ]
      : []),
    ...(trendingSrc
      ? [
          {
            source: { type: 'trending' as const },
            name: intl.string(t.GIF_PICKER_RESULT_TYPE_TRENDING_GIFS),
            src: trendingSrc,
            isVideo: isVideoFile(trendingSrc),
          },
        ]
      : []),
    ...categories.map(({ name, src }) => ({
      source: { type: 'category' as const, name },
      name,
      src,
      isVideo: isVideoFile(src),
    })),
  ];

  return (
    <Masonry
      count={tiles.length}
      maxColumns={MAX_COLUMNS}
      getHeight={getTileHeight}
      onSelect={(index) => onSelect(tiles[index].source)}
      renderItem={(index, style, isFocused) => {
        const { source, name, src, isVideo } = tiles[index];

        return (
          <PickerGif
            key={name}
            src={src}
            isVideo={isVideo}
            label={name}
            style={style}
            color="var(--primary-800)"
            isFocused={isFocused}
            onClick={() => onSelect(source)}
          >
            <div
              className={clsx(
                styles.label,
                source.type === 'favorites' && styles.favorites,
                isFocused && styles.focused,
              )}
            >
              {source.type === 'trending' && <AnalyticsIcon size="xs" color="currentColor" className={styles.icon} />}
              {name}
            </div>
          </PickerGif>
        );
      }}
    />
  );
};
