import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Text, type GridItemProps } from 'discord-mana';
import { AddStickerIcon } from './AddStickerIcon';
import styles from './AddStickerTile.module.css';

interface AddStickerTileProps {
  isInspected: boolean;

  /** In pixels. */
  size: number;

  gridProps: GridItemProps;
  onInspect: () => void;
  onClick: () => void;
}

/** After the stickers of the channel's server. */
export const AddStickerTile = ({
  isInspected,
  size,
  gridProps: { ref, tabIndex, onFocus, ...cellProps },
  onInspect,
  onClick,
}: AddStickerTileProps) => (
  <div {...cellProps}>
    <Clickable
      innerRef={ref}
      tabIndex={tabIndex}
      aria-label={intl.string(t.STICKER_PICKER_CREATE_STICKER_TITLE)}
      className={clsx(styles.tile, isInspected && styles.inspected)}
      style={{ width: size + 2, height: size + 2 }}
      onFocus={onFocus}
      onMouseMove={onInspect}
      onClick={onClick}
    >
      <AddStickerIcon size={36} />

      <Text variant="body-xs/normal" color="interactive-text-active">
        {intl.string(t.STICKER_PICKER_CREATE_STICKER)}
      </Text>
    </Clickable>
  </div>
);
