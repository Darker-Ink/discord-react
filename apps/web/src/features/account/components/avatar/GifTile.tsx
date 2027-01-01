import { useState } from 'react';
import { intl, t } from '@discord-react/intl';
import { GifIcon } from 'discord-mana';
import styles from './GifTile.module.css';
import { ImageSourceTile } from './ImageSourceTile';

const stills = import.meta.glob<string>('@/features/account/assets/gifs/*.png', { eager: true, import: 'default' });
const moving = import.meta.glob<string>('@/features/account/assets/gifs/*.webp', { eager: true, import: 'default' });

interface GifTileProps {
  onClick: () => void;
}

/** Four GIFs that play while the mouse is on them. */
export const GifTile = ({ onClick }: GifTileProps) => {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <ImageSourceTile
      icon={GifIcon}
      label={intl.string(t.SELECT_IMAGE_MODAL_CHOOSE_GIF)}
      background={
        <div className={styles.gifs}>
          {Object.values(isPlaying ? moving : stills).map((source, index) => (
            <img key={index} className={styles.gif} src={source} alt="" />
          ))}
        </div>
      }
      onHoverChange={setIsPlaying}
      onClick={onClick}
    />
  );
};
