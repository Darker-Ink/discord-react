import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, StarIcon, StarOutlineIcon, Tooltip } from 'discord-mana';
import { useState, type KeyboardEvent, type MouseEvent } from 'react';
import { useIsFavoriteGif } from '@/features/gifs/hooks/useIsFavoriteGif';
import { addFavoriteGif, removeFavoriteGif } from '@/features/gifs/lib/favoriteGifs';
import type { ShownGif } from '@/features/gifs/lib/gifs';
import { client } from '@/shared/lib/client';
import styles from './FavoriteGifButton.module.css';

interface FavoriteGifButtonProps {
  gif: ShownGif;
  className?: string;
}

const preventDefault = (event: MouseEvent) => event.preventDefault();

/** The star over a GIF. */
export const FavoriteGifButton = ({ gif, className }: FavoriteGifButtonProps) => {
  const isFavorite = useIsFavoriteGif(gif.url);
  const [isPulsing, setPulsing] = useState(false);
  const label = intl.string(isFavorite ? t.GIF_TOOLTIP_REMOVE_FROM_FAVORITES : t.GIF_TOOLTIP_ADD_TO_FAVORITES);
  const Icon = isFavorite ? StarIcon : StarOutlineIcon;

  const toggle = (event: MouseEvent | KeyboardEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setPulsing(true);

    if (isFavorite) {
      removeFavoriteGif(gif.url);
    } else {
      addFavoriteGif(gif);
    }
  };

  return (
    <Tooltip text={label}>
      <Clickable
        aria-label={label}
        ignoreKeyPress
        className={clsx(styles.button, isFavorite && styles.favorite, isPulsing && styles.pulsing, className)}
        onMouseDown={preventDefault}
        onDoubleClick={preventDefault}
        onMouseEnter={client.settings.loadFrecency}
        onFocus={client.settings.loadFrecency}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            toggle(event);
          }
        }}
        onAnimationEnd={() => setPulsing(false)}
      >
        <Icon size="custom" width={20} height={20} color="currentColor" className={styles.icon} />
      </Clickable>
    </Tooltip>
  );
};

/** For GIFs in messages. */
export const renderGifFavoriteButton = (gif: ShownGif) => <FavoriteGifButton gif={gif} />;
