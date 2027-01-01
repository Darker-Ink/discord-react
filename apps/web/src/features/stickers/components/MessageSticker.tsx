import type { APIStickerItem } from 'discord-mana';
import { useState } from 'react';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';

interface MessageStickerProps {
  sticker: APIStickerItem;

  /** In pixels. */
  size: number;
}

const MessageSticker = ({ sticker, size }: MessageStickerProps) => {
  const [isHovered, setHovered] = useState(false);

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <StickerImage sticker={sticker} size={size} isHovered={isHovered} />
    </div>
  );
};

/** For stickers in messages. */
export const renderMessageSticker = (sticker: APIStickerItem, size: number) => (
  <MessageSticker sticker={sticker} size={size} />
);
