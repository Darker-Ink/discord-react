import type { Sticker } from '@discord/core';
import { Tooltip } from 'discord-mana';
import { useState } from 'react';
import { getOthers } from '@/features/expression-sources/lib/getOthers';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import styles from './OtherStickers.module.css';

const SIZE = 32;

interface OtherStickersProps {
  stickers: Sticker[];

  /** The one that's shown above them. */
  stickerId: string;
}

export const OtherStickers = ({ stickers, stickerId }: OtherStickersProps) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return getOthers(stickers, stickerId).map((sticker) => (
    <Tooltip key={sticker.id} text={sticker.name} delay={300} position="top">
      <div
        className={styles.sticker}
        onMouseEnter={() => setHoveredId(sticker.id)}
        onMouseLeave={() => setHoveredId(null)}
      >
        <StickerImage sticker={sticker} size={SIZE} isHovered={hoveredId === sticker.id} />
      </div>
    </Tooltip>
  ));
};
