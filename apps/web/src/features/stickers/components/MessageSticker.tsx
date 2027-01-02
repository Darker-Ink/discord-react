import { Clickable, Popout, StickerSmallIcon, Tooltip, type APIStickerItem } from 'discord-mana';
import { useRef, useState } from 'react';
import { StickerPopout } from '@/features/expression-sources';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import styles from './MessageSticker.module.css';

interface MessageStickerProps {
  sticker: APIStickerItem;

  /** In pixels. */
  size: number;
}

const MessageSticker = ({ sticker, size }: MessageStickerProps) => {
  const targetRef = useRef<HTMLElement>(null);
  const [isHovered, setHovered] = useState(false);

  return (
    <Popout
      targetElementRef={targetRef}
      align="center"
      renderPopout={({ closePopout, updatePosition }) => (
        <StickerPopout sticker={sticker} onClose={closePopout} onResize={updatePosition} />
      )}
    >
      {({ onClick }, { isShown }) => (
        <Tooltip
          aria-label={false}
          delay={300}
          shouldShow={!isShown}
          __unsupportedReactNodeAsText={
            <span className={styles.name}>
              <StickerSmallIcon size="xs" color="currentColor" />
              {sticker.name}
            </span>
          }
        >
          <Clickable
            innerRef={targetRef}
            className={styles.sticker}
            data-type="sticker"
            data-id={sticker.id}
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <StickerImage sticker={sticker} size={size} isHovered={isHovered} />
          </Clickable>
        </Tooltip>
      )}
    </Popout>
  );
};

/** For stickers in messages. */
export const renderMessageSticker = (sticker: APIStickerItem, size: number) => (
  <MessageSticker sticker={sticker} size={size} />
);
