import { intl, t } from '@discord/i18n';
import { Button, EyePlusIcon, IconButton, Tooltip } from 'discord-mana';
import { TILE_WIDTHS } from '@/features/call/lib/tileSize';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './WatchButtons.module.css';

/** In pixels. Narrower tiles get a shorter text. */
const MIN_FULL_TEXT_WIDTH = 175;

interface WatchButtonsProps {
  /** Of the tile, in pixels. */
  width: number;

  variant: 'overlay-secondary' | 'secondary';

  /** Next to the other streams that the user watches. Just watching it is the click on the tile. */
  onAdd: () => void;
}

/** Over a stream that the user doesn't watch. */
export const WatchButtons = ({ width, variant, onAdd }: WatchButtonsProps) => {
  const size = width < TILE_WIDTHS.roomy ? 'sm' : 'md';
  const isWatching = useClientStore('streams', ({ streams }) => Object.keys(streams).length > 0);
  const addLabel = intl.string(t.STREAM_WATCH_MULTIPLE_TOOLTIP);

  return (
    <div className={styles.buttons}>
      <Button
        variant={variant}
        size={size}
        text={intl.string(width < MIN_FULL_TEXT_WIDTH ? t.WATCH : t.WATCH_STREAM)}
      />

      {isWatching && (
        <Tooltip text={addLabel}>
          <IconButton
            variant={variant}
            size={size}
            icon={EyePlusIcon}
            aria-label={addLabel}
            onClick={(event) => {
              event.stopPropagation();
              onAdd();
            }}
          />
        </Tooltip>
      )}
    </div>
  );
};
