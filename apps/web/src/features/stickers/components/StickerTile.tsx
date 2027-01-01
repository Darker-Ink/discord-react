import type { Sticker } from '@discord/core';
import clsx from 'clsx';
import { Clickable, LockIcon, type GridItemProps } from 'discord-mana';
import { useState, type MouseEvent } from 'react';
import { StickerImage } from '@/shared/components/StickerImage/StickerImage';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { StickerMenu } from './StickerMenu';
import styles from './StickerTile.module.css';

interface StickerTileProps {
  sticker: Sticker;

  /** In pixels. */
  size: number;

  /** The mouse or the arrow keys are on it. */
  isInspected: boolean;

  isAlwaysMoving: boolean;
  isFavorite: boolean;

  /** It can't be sent here. */
  isLocked: boolean;

  gridProps: GridItemProps;
  onInspect: () => void;
  onClick: (event: MouseEvent) => void;
}

export const StickerTile = ({
  sticker,
  size,
  isInspected,
  isAlwaysMoving,
  isFavorite,
  isLocked,
  gridProps: { ref, tabIndex, onFocus, ...cellProps },
  onInspect,
  onClick,
}: StickerTileProps) => {
  const [isPulsing, setPulsing] = useState(false);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <StickerMenu sticker={sticker} isFavorite={isFavorite} onClose={onClose} />
  ));

  return (
    <div {...cellProps}>
      <Clickable
        innerRef={ref}
        tabIndex={tabIndex}
        className={clsx(styles.tile, isInspected && styles.inspected, isPulsing && styles.pulsing)}
        onFocus={onFocus}
        onMouseMove={onInspect}
        onClick={(event: MouseEvent) => {
          setPulsing(event.altKey && !isFavorite);
          onClick(event);
        }}
        onContextMenu={openContextMenu}
        onAnimationEnd={() => setPulsing(false)}
      >
        <StickerImage
          isMasked={isInspected}
          isHovered={isInspected}
          isStill={!isInspected && !isAlwaysMoving}
          sticker={sticker}
          size={size}
          className={isLocked ? styles.locked : undefined}
        />

        {isLocked && (
          <div className={styles.lock}>
            <LockIcon size="xs" color="currentColor" />
          </div>
        )}
      </Clickable>

      {contextMenu}
    </div>
  );
};
