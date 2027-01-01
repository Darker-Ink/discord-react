import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import { GifIcon } from 'discord-mana';
import { usePlaysGifs } from '@/shared/hooks/usePlaysGifs';
import styles from './GifTile.module.css';
import { ImageSourceTile } from './ImageSourceTile';

const stills = import.meta.glob<string>('@/features/account/assets/gifs/*.png', { eager: true, import: 'default' });
const moving = import.meta.glob<string>('@/features/account/assets/gifs/*.webp', { eager: true, import: 'default' });

interface GifTileProps {
  onClick: () => void;
  needsNitro: boolean;
}

/** Opens the GIF picker, in front of four GIFs. */
export const GifTile = ({ onClick, needsNitro }: GifTileProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const isPlaying = usePlaysGifs(isHovered);

  return (
    <ImageSourceTile
      icon={GifIcon}
      label={intl.string(t.SELECT_IMAGE_MODAL_CHOOSE_GIF)}
      background={
        <div className={styles.gifs}>
          {Object.values(isPlaying ? moving : stills).map((source, index) => (
            <div key={index} className={styles.gif} style={{ backgroundImage: `url(${source})` }} />
          ))}
        </div>
      }
      needsNitro={needsNitro}
      onHoverChange={setIsHovered}
      onClick={onClick}
    />
  );
};
