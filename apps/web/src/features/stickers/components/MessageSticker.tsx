import { StickerSmallIcon, Tooltip, type APIStickerItem } from 'discord-mana';
import { useState } from 'react';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import styles from './MessageSticker.module.css';

interface MessageStickerProps {
  sticker: APIStickerItem;

  /** In pixels. */
  size: number;
}

const MessageSticker = ({ sticker, size }: MessageStickerProps) => {
  const [isHovered, setHovered] = useState(false);

  return (
    <Tooltip
      aria-label={false}
      delay={300}
      __unsupportedReactNodeAsText={
        <span className={styles.name}>
          <StickerSmallIcon size="xs" color="currentColor" />
          {sticker.name}
        </span>
      }
    >
      <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <StickerImage sticker={sticker} size={size} isHovered={isHovered} />
      </div>
    </Tooltip>
  );
};

/** For stickers in messages. */
export const renderMessageSticker = (sticker: APIStickerItem, size: number) => (
  <MessageSticker sticker={sticker} size={size} />
);
